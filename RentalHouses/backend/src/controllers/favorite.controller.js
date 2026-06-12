import { Favorite } from '../models/index.js'
import { Property } from '../models/Property.model.js'
import { ApiError, ApiResponse, paginate, paginationMeta } from '../utils/ApiResponse.js'

export const getFavorites = async (req, res) => {
  const { page=1,limit=12 } = req.query
  const { skip,limit:l,page:p } = paginate(page,limit)
  const [favorites,total] = await Promise.all([
    Favorite.find({user:req.user._id}).sort({createdAt:-1}).skip(skip).limit(l)
      .populate({path:'property',select:'title images price location propertyType bedrooms bathrooms status rating moderationStatus'}),
    Favorite.countDocuments({user:req.user._id}),
  ])
  res.json(new ApiResponse(200,{favorites,pagination:paginationMeta(total,p,l)}))
}

export const addFavorite = async (req, res) => {
  const property = await Property.findById(req.params.propertyId)
  if (!property) throw new ApiError(404,'Property not found')
  const existing = await Favorite.findOne({user:req.user._id,property:req.params.propertyId})
  if (existing) throw new ApiError(409,'Already saved')
  await Favorite.create({user:req.user._id,property:req.params.propertyId,notes:req.body.notes})
  await Property.findByIdAndUpdate(req.params.propertyId,{$inc:{saveCount:1}})
  res.status(201).json(new ApiResponse(201,null,'Property saved'))
}

export const removeFavorite = async (req, res) => {
  const fav = await Favorite.findOneAndDelete({user:req.user._id,property:req.params.propertyId})
  if (!fav) throw new ApiError(404,'Not in favorites')
  await Property.findByIdAndUpdate(req.params.propertyId,{$inc:{saveCount:-1}})
  res.json(new ApiResponse(200,null,'Removed from favorites'))
}

export const checkFavorite = async (req, res) => {
  const fav = await Favorite.findOne({user:req.user._id,property:req.params.propertyId})
  res.json(new ApiResponse(200,{isSaved:!!fav}))
}
