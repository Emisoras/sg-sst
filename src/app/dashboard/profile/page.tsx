'use client';

import { ProfileForm } from '@/components/profile/profile-form';

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold md:text-2xl font-headline">Perfil de Usuario</h1>
      <ProfileForm />
    </div>
  );
}