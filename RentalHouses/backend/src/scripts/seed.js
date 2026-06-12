import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { User } from '../models/User.model.js'
import { Property } from '../models/Property.model.js'

const seed = async () => {
  await connectDB()
  await Promise.all([User.deleteMany({}), Property.deleteMany({})])
  console.log('🗑  Cleared existing data')

  const admin    = await User.create({ firstName:'Admin', lastName:'Nyumba', email:'admin@nyumba.ke', password:'Password123!', role:'admin', isVerified:true })
  const tenant   = await User.create({ firstName:'Jane', lastName:'Wanjiru', email:'tenant@nyumba.ke', password:'Password123!', role:'tenant', isVerified:true, location:'Nairobi' })
  const landlord = await User.create({ firstName:'James', lastName:'Kamau', email:'landlord@nyumba.ke', password:'Password123!', role:'landlord', isVerified:true, phone:'+254712345678' })
  const agent    = await User.create({ firstName:'Sarah', lastName:'Otieno', email:'agent@nyumba.ke', password:'Password123!', role:'agent', isVerified:true, agentProfile:{ verificationStatus:'verified', serviceAreas:['Westlands','Kilimani','Karen'], specializations:['residential'] } })

  console.log('👥 Users created')

  await Property.insertMany([
    { title:'Modern 2BR in Westlands', description:'Beautifully finished apartment in prime Westlands. Modern kitchen, spacious living area, balcony with city views. 24/7 security, ample parking.', price:{amount:45000}, propertyType:'2br', bedrooms:2, bathrooms:2, size:950, location:{county:'Nairobi',town:'Westlands',estate:'Parklands',coordinates:{type:'Point',coordinates:[36.8089,-1.2635]}}, amenities:['parking','wifi','security_guard','balcony','cctv'], status:'vacant', moderationStatus:'approved', isFeatured:true, owner:landlord._id, viewCount:342 },
    { title:'Cozy Bedsitter, Kilimani', description:'Compact and affordable bedsitter perfect for young professionals. Close to Yaya Centre and major bus routes.', price:{amount:18500}, propertyType:'bedsitter', bedrooms:0, bathrooms:1, size:380, location:{county:'Nairobi',town:'Kilimani',estate:'Hurlingham'}, amenities:['wifi','piped_water'], status:'vacant', moderationStatus:'approved', owner:landlord._id, viewCount:198 },
    { title:'Spacious 3BR Townhouse, Karen', description:'Stunning 3-bedroom townhouse with private garden. Ideal for families. Walking distance to Karen Shopping Centre.', price:{amount:120000}, propertyType:'3br', bedrooms:3, bathrooms:3, size:2200, location:{county:'Nairobi',town:'Karen',estate:'Karen Hardy'}, amenities:['parking','garden','swimming_pool','security_guard','cctv','backup_generator','furnished'], status:'vacant', moderationStatus:'approved', isFeatured:true, owner:landlord._id, viewCount:512 },
    { title:'Studio Apartment, Lavington', description:'Well-maintained studio in quiet Lavington. All utilities included.', price:{amount:28000}, propertyType:'studio', bedrooms:1, bathrooms:1, size:550, location:{county:'Nairobi',town:'Lavington'}, amenities:['parking','wifi'], status:'vacant', moderationStatus:'pending', owner:agent._id },
    { title:'1BR Apartment, South B', description:'Newly painted 1-bedroom with modern fittings. Near Crossroads Mall.', price:{amount:22000}, propertyType:'1br', bedrooms:1, bathrooms:1, size:650, location:{county:'Nairobi',town:'South B'}, amenities:['parking','piped_water','prepaid_electricity'], status:'vacant', moderationStatus:'approved', owner:landlord._id },
    { title:'2BR Apartment, Ruaka', description:'Affordable 2-bedroom in growing Ruaka. Great access to Limuru Road.', price:{amount:32000}, propertyType:'2br', bedrooms:2, bathrooms:1, size:800, location:{county:'Nairobi',town:'Ruaka'}, amenities:['parking','borehole'], status:'vacant', moderationStatus:'approved', owner:landlord._id },
  ])

  console.log('🏘  Properties created')
  console.log('\n✅ Seed complete!\n')
  console.log('Demo accounts:')
  console.log('  tenant@nyumba.ke   / Password123!')
  console.log('  landlord@nyumba.ke / Password123!')
  console.log('  agent@nyumba.ke    / Password123!')
  console.log('  admin@nyumba.ke    / Password123!\n')

  await mongoose.disconnect()
}

seed().catch(e => { console.error(e); process.exit(1) })
