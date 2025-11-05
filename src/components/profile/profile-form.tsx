'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth, useUser } from '@/firebase';
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { useEffect } from 'react';

// Schema for updating user profile information
const profileFormSchema = z.object({
  displayName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  photo: z.any().optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

// Schema for changing the password
const passwordFormSchema = z.object({
    currentPassword: z.string().min(6, 'La contraseña actual es requerida.'),
    newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
  }).refine(data => data.currentPassword !== data.newPassword, {
    message: "La nueva contraseña no puede ser igual a la actual.",
    path: ["newPassword"],
  });

type PasswordFormValues = z.infer<typeof passwordFormSchema>;


// Helper to convert file to Base64 Data URI
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};


export function ProfileForm() {
  const { user } = useUser();
  const auth = useAuth();
  const { toast } = useToast();

  // Form for profile details
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      displayName: user?.displayName || '',
      photo: undefined,
    },
  });

  // Form for password change
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        displayName: user.displayName || '',
      });
    }
  }, [user, profileForm]);

  const onProfileSubmit = async (data: ProfileFormValues) => {
    if (!user) return;

    try {
      let photoURL = user.photoURL;
      const photoFile = data.photo?.[0];

      if (photoFile) {
        photoURL = await fileToBase64(photoFile);
      }

      await updateProfile(user, {
        displayName: data.displayName,
        photoURL: photoURL,
      });

      toast({
        title: 'Perfil Actualizado',
        description: 'Su información ha sido guardada correctamente.',
      });
      profileForm.reset({ ...data, photo: undefined }); // Reset form but keep values
    } catch (error) {
      console.error("Error updating profile: ", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo actualizar su perfil. Intente de nuevo.',
      });
    }
  };

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    if (!user || !user.email) return;

    try {
        // Re-authenticate the user first
        const credential = EmailAuthProvider.credential(user.email, data.currentPassword);
        await reauthenticateWithCredential(user, credential);
        
        // If re-authentication is successful, update the password
        await updatePassword(user, data.newPassword);
        
        toast({
            title: 'Contraseña Actualizada',
            description: 'Su contraseña ha sido cambiada exitosamente.',
        });
        passwordForm.reset();
    } catch (error: any) {
        console.error("Error changing password: ", error);
        let description = 'Ocurrió un error al cambiar la contraseña.';
        if (error.code === 'auth/wrong-password') {
            description = 'La contraseña actual es incorrecta. Por favor, verifíquela.';
            passwordForm.setError('currentPassword', { type: 'manual', message: 'Contraseña incorrecta.'});
        }
        toast({
            variant: 'destructive',
            title: 'Error',
            description: description,
        });
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>Actualice su nombre y foto de perfil.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
              <FormField
                control={profileForm.control}
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Su nombre" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="photo"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Foto de Perfil</FormLabel>
                        <FormControl>
                            <Input type="file" accept="image/*" {...profileForm.register("photo")} />
                        </FormControl>
                        <FormDescription>
                           Subir una nueva foto reemplazará la actual.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
              />
              <Button type="submit" disabled={profileForm.formState.isSubmitting || !profileForm.formState.isDirty}>
                {profileForm.formState.isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Save className="mr-2 h-4 w-4" />
                )}
                Guardar Cambios
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Cambiar Contraseña</CardTitle>
          <CardDescription>Actualice su contraseña de acceso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
              <FormField
                control={passwordForm.control}
                name="currentPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña Actual</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={passwordForm.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nueva Contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" variant="secondary" disabled={passwordForm.formState.isSubmitting}>
                {passwordForm.formState.isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Save className="mr-2 h-4 w-4" />
                )}
                Actualizar Contraseña
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}