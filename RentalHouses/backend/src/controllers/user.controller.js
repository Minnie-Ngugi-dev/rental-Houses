import { User } from '../models/User.model.js'
import { VerificationRequest } from '../models/index.js'
import { ApiError, ApiResponse } from '../utils/ApiResponse.js'
import { invalidateUserCache } from '../middleware/auth.middleware.js'

export const getPublicProfile = async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('firstName lastName role profileImage bio location agentProfile.verificationStatus agentProfile.serviceAreas agentProfile.specializations rating createdAt')
  if (!user) throw new ApiError(404,'User not found')
  res.json(new ApiResponse(200,{user}))
}

export const updateProfile = async (req, res) => {
  const allowed = ['firstName','lastName','phone','bio','location']
  const updates = {}
  allowed.forEach(f => { if (req.body[f]!==undefined) updates[f]=req.body[f] })
  const user = await User.findByIdAndUpdate(req.user._id,updates,{new:true,runValidators:true})
  await invalidateUserCache(req.user._id)
  res.json(new ApiResponse(200,{user:user.toPublicJSON()},'Profile updated'))
}

export const changePassword = async (req, res) => {
  const { currentPassword,newPassword } = req.body
  const user = await User.findById(req.user._id).select('+password')
  const isMatch = await user.comparePassword(currentPassword)
  if (!isMatch) throw new ApiError(400,'Current password is incorrect')
  user.password = newPassword
  await user.save()
  await invalidateUserCache(req.user._id)
  res.json(new ApiResponse(200,null,'Password changed successfully'))
}

export const submitVerificationRequest = async (req, res) => {
  if (req.user.role!=='agent') throw new ApiError(403,'Only agents can apply for verification')
  const existing = await VerificationRequest.findOne({agent:req.user._id,status:{$in:['pending','under_review']}})
  if (existing) throw new ApiError(409,'You have a pending verification request')
  const request = await VerificationRequest.create({...req.body,agent:req.user._id})
  await User.findByIdAndUpdate(req.user._id,{'agentProfile.verificationStatus':'pending'})
  await invalidateUserCache(req.user._id)
  res.status(201).json(new ApiResponse(201,{request},'Verification request submitted'))
}

export const getVerificationStatus = async (req, res) => {
  const request = await VerificationRequest.findOne({agent:req.user._id}).sort({createdAt:-1})
  res.json(new ApiResponse(200,{
    status:req.user.agentProfile?.verificationStatus||'unverified',
    request:request||null,
  }))
}
