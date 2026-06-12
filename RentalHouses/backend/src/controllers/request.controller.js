import { HouseRequest, Notification } from '../models/index.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'

export const getRequests = async (req, res) => {
  const { page=1,limit=12,county,town,minBudget,maxBudget,propertyType,status='open' } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = { isPublic:true }
  if (status) filter.status = status
  if (county) filter['preferredLocations.county'] = { $regex:county,$options:'i' }
  if (town)   filter['preferredLocations.town']   = { $regex:town,$options:'i' }
  if (propertyType) filter.propertyTypes = propertyType
  if (minBudget||maxBudget) { filter['budget.max']={};if(minBudget)filter['budget.max'].$gte=+minBudget;if(maxBudget)filter['budget.max'].$lte=+maxBudget }
  const [requests,total] = await Promise.all([
    HouseRequest.find(filter).sort({createdAt:-1}).skip(skip).limit(l).populate('tenant','firstName lastName profileImage').lean(),
    HouseRequest.countDocuments(filter),
  ])
  res.json(new ApiResponse(200,{requests,pagination:paginationMeta(total,p,l)}))
}

export const getMyRequests = async (req, res) => {
  const { page=1,limit=12,status } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = { tenant:req.user._id }
  if (status) filter.status = status
  const [requests,total] = await Promise.all([
    HouseRequest.find(filter).sort({createdAt:-1}).skip(skip).limit(l)
      .populate('responses.respondent','firstName lastName profileImage agentProfile.verificationStatus')
      .populate('responses.property','title images price location status').lean(),
    HouseRequest.countDocuments(filter),
  ])
  res.json(new ApiResponse(200,{requests,pagination:paginationMeta(total,p,l)}))
}

export const getRequest = async (req, res) => {
  const request = await HouseRequest.findById(req.params.id)
    .populate('tenant','firstName lastName profileImage')
    .populate('responses.respondent','firstName lastName profileImage agentProfile.verificationStatus rating')
    .populate('responses.property','title images price location propertyType bedrooms status rating')
  if (!request) throw new ApiError(404,'Request not found')
  res.json(new ApiResponse(200,{request}))
}

export const createRequest = async (req, res) => {
  const data = { ...req.body, tenant:req.user._id }
  if (!data.expiresAt) data.expiresAt = new Date(Date.now()+30*24*60*60*1000)
  const request = await HouseRequest.create(data)
  res.status(201).json(new ApiResponse(201,{request},'House request posted'))
}

export const respondToRequest = async (req, res) => {
  const { propertyId,message } = req.body
  const request = await HouseRequest.findById(req.params.id)
  if (!request) throw new ApiError(404,'Request not found')
  if (request.status!=='open') throw new ApiError(400,'Request no longer open')
  if (request.responses.some(r=>r.respondent.toString()===req.user._id.toString()))
    throw new ApiError(409,'Already responded')
  request.responses.push({ respondent:req.user._id,respondentRole:req.user.role,property:propertyId,message })
  await request.save()
  await Notification.create({
    recipient:request.tenant,type:'request_response',
    title:'New response to your house request',
    body:`${req.user.firstName} responded to "${request.title}"`,
    link:`/requests/${request._id}`,relatedRequest:request._id,relatedUser:req.user._id,
  })
  res.status(201).json(new ApiResponse(201,null,'Response submitted'))
}

export const updateRequestStatus = async (req, res) => {
  const request = await HouseRequest.findOneAndUpdate(
    {_id:req.params.id,tenant:req.user._id},{status:req.body.status},{new:true}
  )
  if (!request) throw new ApiError(404,'Request not found or unauthorized')
  res.json(new ApiResponse(200,{status:request.status}))
}
