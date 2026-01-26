import ProfilePageClient from '../../../components/profile/ProfilePageClient'

export const metadata = {
  title: 'My Profile - Elegance Boutique',
  description: 'Manage your profile information',
}

export default function ProfilePage() {
  return (
    <div className="container my-4">
      <h1 className="h2 mb-4">My Profile</h1>
      <ProfilePageClient />
    </div>
  )
}

