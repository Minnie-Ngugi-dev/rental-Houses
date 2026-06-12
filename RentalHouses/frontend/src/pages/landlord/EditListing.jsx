import { useParams, useNavigate } from 'react-router-dom'
import { useProperty, useUpdateProperty } from '../../hooks/useProperties.js'
import { LoadingScreen } from '../../components/common/index.jsx'
import { Button } from '../../components/common/index.jsx'

export default function EditListing() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, isLoading } = useProperty(id)
  if (isLoading) return <LoadingScreen />
  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 font-heading mb-2">Edit Listing</h1>
      <p className="text-gray-500 text-sm mb-6">Editing: {data?.property?.title}</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <p className="text-gray-500 text-sm">Edit form mirrors Create Listing wizard with pre-filled data.</p>
        <p className="text-xs text-gray-400 mt-2">Full implementation loads existing property data into all form fields.</p>
        <Button className="mt-4" onClick={() => navigate('/my-listings')}>← Back to Listings</Button>
      </div>
    </div>
  )
}
