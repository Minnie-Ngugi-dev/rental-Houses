import { User } from '../models/User.model.js'
import { Property } from '../models/Property.model.js'
import { HouseRequest, Notification, VerificationRequest, Report } from '../models/index.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'
import { sendEmail, emailTemplates } from '../services/email.service.js'
import { invalidateUserCache } from '../middleware/auth.middleware.js'
import { indexProperty } from '../services/search/searchService.js'

export const getAdminDashboard = async (req, res) => {
  const [totalUsers,totalProperties,activeRequests,pendingVerifications,pendingListings,openReports,usersByRole] = await Promise.all([
    User.countDocuments({role:{$ne:'admin'}}),
    Property.countDocuments(),
    HouseRequest.countDocuments({status:'open'}),
    VerificationRequest.countDocuments({status:{$in:['pending','under_review']}}),
    Property.countDocuments({moderationStatus:'pending'}),
    Report.countDocuments({status:'open'}),
    User.aggregate([{$group:{_id:'$role',count:{$sum:1}}}]),
  ])
  const roleMap = usersByRole.reduce((a,r)=>({...a,[r._id]:r.count}),{})
  res.json(new ApiResponse(200,{
    stats:{totalUsers,totalProperties,activeRequests,pendingVerifications,pendingListings,openReports},
    usersByRole:roleMap,
  }))
}

export const getAdminUsers = async (req, res) => {
  const { page=1,limit=20,role,isActive,isSuspended,search } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = {}
  if (role) filter.role=role
  if (isActive!==undefined) filter.isActive=isActive==='true'
  if (isSuspended!==undefined) filter.isSuspended=isSuspended==='true'
  if (search) filter.$or=[{firstName:{$regex:search,$options:'i'}},{lastName:{$regex:search,$options:'i'}},{email:{$regex:search,$options:'i'}}]
  const [users,total] = await Promise.all([
    User.find(filter).sort({createdAt:-1}).skip(skip).limit(l).lean(),
    User.countDocuments(filter),
  ])
  res.json(new ApiResponse(200,{users,pagination:paginationMeta(total,p,l)}))
}

export const suspendUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id,{isSuspended:true,suspendedReason:req.body.reason},{new:true})
  if (!user) throw new ApiError(404,'User not found')
  await invalidateUserCache(req.params.id)
  await Notification.create({recipient:user._id,type:'account_suspended',title:'Account Suspended',body:`Your account has been suspended. Reason: ${req.body.reason}`})
  res.json(new ApiResponse(200,null,'User suspended'))
}

export const unsuspendUser = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id,{isSuspended:false,suspendedReason:undefined})
  await invalidateUserCache(req.params.id)
  res.json(new ApiResponse(200,null,'User unsuspended'))
}

export const getPendingListings = async (req, res) => {
  const { page=1,limit=20 } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const [properties,total] = await Promise.all([
    Property.find({moderationStatus:'pending'}).sort({createdAt:1}).skip(skip).limit(l).populate('owner','firstName lastName email').lean(),
    Property.countDocuments({moderationStatus:'pending'}),
  ])
  res.json(new ApiResponse(200,{properties,pagination:paginationMeta(total,p,l)}))
}

export const moderateListing = async (req, res) => {
  const { status,notes } = req.body
  const property = await Property.findByIdAndUpdate(req.params.id,{
    moderationStatus:status,moderationNotes:notes,moderatedBy:req.user._id,moderatedAt:new Date(),
  },{new:true}).populate('owner','firstName email')
  if (!property) throw new ApiError(404,'Property not found')
  if (status==='approved') {
    indexProperty(property.toObject()).catch(()=>{})
    const tpl = emailTemplates.listingApproved(property.owner.firstName,property.title)
    sendEmail({to:property.owner.email,...tpl}).catch(()=>{})
  }
  await Notification.create({
    recipient:property.owner._id,
    type:status==='approved'?'listing_approved':'listing_rejected',
    title:status==='approved'?'Listing approved! 🎉':'Listing rejected',
    body:status==='approved'?`"${property.title}" is now live.`:`"${property.title}" was rejected. ${notes||''}`,
    relatedProperty:property._id,
  })
  res.json(new ApiResponse(200,null,`Listing ${status}`))
}

export const getVerificationRequests = async (req, res) => {
  const { page=1,limit=20,status } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = {}; if (status) filter.status=status
  const [verifications,total] = await Promise.all([
    VerificationRequest.find(filter).sort({createdAt:1}).skip(skip).limit(l).populate('agent','firstName lastName email phone profileImage').lean(),
    VerificationRequest.countDocuments(filter),
  ])
  res.json(new ApiResponse(200,{verifications,pagination:paginationMeta(total,p,l)}))
}

export const reviewVerification = async (req, res) => {
  const { status,notes } = req.body
  const vr = await VerificationRequest.findByIdAndUpdate(req.params.id,{
    status:status==='approved'?'approved':'rejected',reviewedBy:req.user._id,
    reviewedAt:new Date(),reviewNotes:notes,
    rejectionReason:status==='rejected'?notes:undefined,
  },{new:true}).populate('agent','firstName email')
  if (!vr) throw new ApiError(404,'Verification request not found')
  await User.findByIdAndUpdate(vr.agent._id,{'agentProfile.verificationStatus':status==='approved'?'verified':'rejected'})
  await invalidateUserCache(vr.agent._id)
  await Notification.create({
    recipient:vr.agent._id,
    type:status==='approved'?'verification_approved':'verification_rejected',
    title:status==='approved'?'Verification approved! 🎉':'Verification rejected',
    body:status==='approved'?'You are now a verified agent on Nyumba.':`Rejected. ${notes||'Contact support.'}`,
  })
  if (status==='approved') {
    const tpl = emailTemplates.agentVerified(vr.agent.firstName)
    sendEmail({to:vr.agent.email,...tpl}).catch(()=>{})
  }
  res.json(new ApiResponse(200,null,`Verification ${status}`))
}

export const getReports = async (req, res) => {
  const { page=1,limit=20,status,targetType } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = {}; if (status) filter.status=status; if (targetType) filter.targetType=targetType
  const [reports,total] = await Promise.all([
    Report.find(filter).sort({createdAt:-1}).skip(skip).limit(l).populate('reporter','firstName lastName email').lean(),
    Report.countDocuments(filter),
  ])
  res.json(new ApiResponse(200,{reports,pagination:paginationMeta(total,p,l)}))
}

export const resolveReport = async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id,{status:'resolved',resolution:req.body.resolution,resolvedBy:req.user._id,resolvedAt:new Date()},{new:true})
  if (!report) throw new ApiError(404,'Report not found')
  res.json(new ApiResponse(200,null,'Report resolved'))
}

export const createReport = async (req, res) => {
  const report = await Report.create({
    reporter:req.user._id,targetType:req.body.targetType,
    targetId:req.params.id,reason:req.body.reason,description:req.body.description,
  })
  res.status(201).json(new ApiResponse(201,{report},'Report submitted'))
}
