import { Review, Notification } from '../models/index.js'
import { Property } from '../models/Property.model.js'
import { User } from '../models/User.model.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'

export const getReviews = async (req, res) => {
  const { targetType,targetId } = req.params
  const { page=1,limit=10,sortBy='newest' } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const sortMap = {newest:{createdAt:-1},highest:{rating:-1},lowest:{rating:1}}
  const filter = {targetType,targetId,isApproved:true}
  const [reviews,total,agg] = await Promise.all([
    Review.find(filter).sort(sortMap[sortBy]||sortMap.newest).skip(skip).limit(l)
      .populate('author','firstName lastName profileImage').lean(),
    Review.countDocuments(filter),
    Review.aggregate([{$match:filter},{$group:{_id:null,avg:{$avg:'$rating'},dist:{$push:'$rating'}}}]),
  ])
  const summary = agg[0]
    ? { average:Math.round(agg[0].avg*10)/10, count:total,
        distribution:[1,2,3,4,5].reduce((a,n)=>({...a,[n]:agg[0].dist.filter(r=>r===n).length}),{}) }
    : { average:0,count:0,distribution:{} }
  res.json(new ApiResponse(200,{reviews,summary,pagination:paginationMeta(total,p,l)}))
}

export const createReview = async (req, res) => {
  const { targetType,targetId } = req.params
  const existing = await Review.findOne({author:req.user._id,targetId})
  if (existing) throw new ApiError(409,'Already reviewed')
  const review = await Review.create({...req.body,author:req.user._id,targetType,targetId})
  const agg = await Review.aggregate([
    {$match:{targetId:review.targetId,isApproved:true}},
    {$group:{_id:null,avg:{$avg:'$rating'},count:{$sum:1}}},
  ])
  if (agg[0]) {
    const upd = {'rating.average':Math.round(agg[0].avg*10)/10,'rating.count':agg[0].count}
    if (targetType==='property') await Property.findByIdAndUpdate(targetId,upd)
    else await User.findByIdAndUpdate(targetId,upd)
  }
  await review.populate('author','firstName lastName profileImage')
  res.status(201).json(new ApiResponse(201,{review},'Review submitted'))
}

export const respondToReview = async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.reviewId,
    {'ownerResponse.body':req.body.body,'ownerResponse.respondedAt':new Date()},{new:true}
  )
  if (!review) throw new ApiError(404,'Review not found')
  res.json(new ApiResponse(200,{review}))
}
