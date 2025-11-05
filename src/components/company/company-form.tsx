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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirestore, useUser, useDoc, useMemoFirebase, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp, collection } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';
import { Company } from '@/lib/definitions';
import { useRouter } from 'next/navigation';

const companyFormSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  nit: z.string().min(5, 'El NIT debe tener al menos 5 caracteres.'),
  direccion: z.string().min(5, 'La dirección es requerida.'),
  municipio: z.string().min(3, 'El municipio es requerido.'),
  departamento: z.string().min(3, 'El departamento es requerido.'),
  telefono: z.string().min(7, 'El teléfono debe tener al menos 7 dígitos.'),
  correo: z.string().email('Debe ser un correo electrónico válido.'),
  arl: z.string().min(2, 'La ARL es requerida.'),
  numeroTrabajadores: z.coerce.number().int().positive('Debe ser un número positivo.'),
  nivelRiesgo: z.enum(['1', '2', '3', '4', '5']),
  actividadEconomica: z.string().min(3, 'La actividad económica es requerida.'),
  logo: z.any().optional(),
});

type CompanyFormValues = z.infer<typeof companyFormSchema>;

interface CompanyFormProps {
  companyId?: string;
}

export function CompanyForm({ companyId }: CompanyFormProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const isEditing = !!companyId;

  const companyRef = useMemoFirebase(() => {
    if (!firestore || !companyId || !user) return null;
    return doc(firestore, 'empresas', companyId);
  }, [firestore, companyId, user]);

  const { data: companyData, isLoading: isLoadingData } = useDoc<Company>(companyRef);

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
        nombre: '',
        nit: '',
        direccion: '',
        municipio: '',
        departamento: '',
        telefono: '',
        correo: '',
        arl: '',
        numeroTrabajadores: 1,
        nivelRiesgo: '1',
        actividadEconomica: '',
    },
  });

  const {
    handleSubmit,
    reset,
    formState: { isDirty },
    register,
  } = form;

  const logoFileRef = register("logo");

  useEffect(() => {
    if (isEditing && companyData) {
      reset({
        ...companyData,
        nivelRiesgo: String(companyData.nivelRiesgo) as '1' | '2' | '3' | '4' | '5',
      });
    }
  }, [isEditing, companyData, reset]);
  
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
  };

  const onSubmit = async (data: CompanyFormValues) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Usuario o base de datos no disponible.' });
      return;
    }

    setIsProcessing(true);

    try {
      let logoURL = isEditing ? companyData?.logoURL : undefined;
      const logoFile = data.logo?.[0];

      if (logoFile) {
        logoURL = await fileToBase64(logoFile);
      }

      const dataToSave = {
        ...data,
        userId: user.uid,
        nivelRiesgo: Number(data.nivelRiesgo),
        logoURL,
        lastUpdated: serverTimestamp(),
      };
      
      // @ts-ignore
      delete dataToSave.logo; // Remove file from data to be saved to Firestore

      const collectionRef = collection(firestore, 'empresas');
      
      if (isEditing && companyId) {
        const docRef = doc(collectionRef, companyId);
        await setDocumentNonBlocking(docRef, dataToSave, { merge: true });
        toast({ title: 'Éxito', description: 'La información de la empresa ha sido actualizada.' });
        router.push(`/dashboard/empresas/${companyId}`);
        router.refresh();
      } else {
        const dataToCreate = {
            ...dataToSave,
            fechaRegistro: serverTimestamp(),
        };
        const newDocRef = await addDocumentNonBlocking(collectionRef, dataToCreate);
        toast({ title: 'Éxito', description: 'Nueva empresa creada.' });
        router.push('/dashboard/empresas');
        router.refresh();
      }

    } catch (error) {
      console.error('Error saving company data: ', error);
      toast({ variant: 'destructive', title: 'Error al Guardar', description: 'Ocurrió un error al guardar los datos de la empresa.' });
    } finally {
        setIsProcessing(false);
    }
  };
  
  if (isLoadingData && isEditing) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
            control={form.control}
            name="nombre"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nombre de la Empresa</FormLabel>
                <FormControl>
                    <Input placeholder="Mi Empresa S.A.S." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="nit"
            render={({ field }) => (
                <FormItem>
                <FormLabel>NIT</FormLabel>
                <FormControl>
                    <Input placeholder="900.123.456-7" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
             <FormField
            control={form.control}
            name="direccion"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Dirección</FormLabel>
                <FormControl>
                    <Input placeholder="Calle 123 # 45-67" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="municipio"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Municipio</FormLabel>
                <FormControl>
                    <Input placeholder="Bogotá D.C." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="departamento"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Departamento</FormLabel>
                <FormControl>
                    <Input placeholder="Cundinamarca" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="telefono"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Teléfono</FormLabel>
                <FormControl>
                    <Input placeholder="3001234567" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="correo"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Correo Electrónico</FormLabel>
                <FormControl>
                    <Input type="email" placeholder="contacto@empresa.com" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="arl"
            render={({ field }) => (
                <FormItem>
                <FormLabel>ARL</FormLabel>
                <FormControl>
                    <Input placeholder="SURA" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="numeroTrabajadores"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Número de Trabajadores</FormLabel>
                <FormControl>
                    <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
                control={form.control}
                name="nivelRiesgo"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nivel de Riesgo</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccione un nivel" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="1">1</SelectItem>
                            <SelectItem value="2">2</SelectItem>
                            <SelectItem value="3">3</SelectItem>
                            <SelectItem value="4">4</SelectItem>
                            <SelectItem value="5">5</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="actividadEconomica"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Actividad Económica</FormLabel>
                    <FormControl>
                        <Input placeholder="Construcción de edificios residenciales" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="logo"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Logo de la Empresa</FormLabel>
                        <FormControl>
                            <Input type="file" accept="image/*" {...logoFileRef} />
                        </FormControl>
                        <FormDescription>
                            {isEditing && companyData?.logoURL ? "Subir un nuevo archivo reemplazará el logo actual." : "Suba el logo de la empresa."}
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <Button type="submit" disabled={isProcessing || (isEditing && !isDirty)}>
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {isProcessing ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Empresa')}
        </Button>
      </form>
    </Form>
  );
}

    