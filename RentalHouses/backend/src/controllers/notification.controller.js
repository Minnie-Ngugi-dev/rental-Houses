import { Notification } from '../models/index.js'
import { ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'

export const getNotifications = async (req, res) => {
  const { page=1,limit=20,isRead } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const filter = {recipient:req.user._id}
  if (isRead!==undefined) filter.isRead = isRead==='true'
  const [notifications,total,unreadCount] = await Promise.all([
    Notification.find(filter).sort({createdAt:-1}).skip(skip).limit(l).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({recipient:req.user._id,isRead:false}),
  ])
  res.json(new ApiResponse(200,{notifications,unreadCount,pagination:paginationMeta(total,p,l)}))
}

export const markNotificationRead = async (req, res) => {
  await Notification.findOneAndUpdate({_id:req.params.id,recipient:req.user._id},{isRead:true,readAt:new Date()})
  res.json(new ApiResponse(200,null,'Marked as read'))
}

export const markAllRead = async (req, res) => {
  await Notification.updateMany({recipient:req.user._id,isRead:false},{isRead:true,readAt:new Date()})
  res.json(new ApiResponse(200,null,'All marked as read'))
}
