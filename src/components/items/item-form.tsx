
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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { useFirestore, useUser, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Save } from 'lucide-react';
import { SgsstItem } from '@/lib/definitions';
import { useEffect } from 'react';

const riskLevels = [
    { id: 1, label: 'Riesgo 1' },
    { id: 2, label: 'Riesgo 2' },
    { id: 3, label: 'Riesgo 3' },
    { id: 4, label: 'Riesgo 4' },
    { id: 5, label: 'Riesgo 5' },
] as const;

const formSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido.'),
  nombre: z.string().min(3, 'El nombre es requerido.'),
  descripcion: z.string().min(10, 'La descripción es requerida.'),
  nivelesRiesgo: z.array(z.number()).refine((value) => value.some((item) => item), {
    message: 'Debe seleccionar al menos un nivel de riesgo.',
  }),
  numeroTrabajadoresMinimo: z.coerce.number().int().min(0).optional().default(0),
  numeroTrabajadoresMaximo: z.coerce.number().int().min(0).optional().default(99999),
  activo: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

interface ItemFormProps {
  item?: SgsstItem;
  onSuccess?: () => void;
}

export function ItemForm({ item, onSuccess }: ItemFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const isEditing = !!item;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditing ? {
        ...item,
        numeroTrabajadoresMinimo: item.numeroTrabajadoresMinimo ?? 0,
        numeroTrabajadoresMaximo: item.numeroTrabajadoresMaximo ?? 99999,
    } : {
      codigo: '',
      nombre: '',
      descripcion: '',
      nivelesRiesgo: [],
      numeroTrabajadoresMinimo: 0,
      numeroTrabajadoresMaximo: 99999,
      activo: true,
    },
  });

  useEffect(() => {
    if (isEditing && item) {
        form.reset({
            ...item,
            numeroTrabajadoresMinimo: item.numeroTrabajadoresMinimo ?? 0,
            numeroTrabajadoresMaximo: item.numeroTrabajadoresMaximo ?? 99999,
        });
    }
  }, [item, isEditing, form]);


  const onSubmit = async (data: FormValues) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Debe iniciar sesión para realizar esta acción.' });
      return;
    }

    const dataToSave = { ...data };

    try {
        if (isEditing && item) {
            const docRef = doc(firestore, 'items', item.id);
            await setDocumentNonBlocking(docRef, dataToSave, { merge: true });
            toast({ title: 'Éxito', description: 'Ítem actualizado correctamente.' });
        } else {
            const collectionRef = collection(firestore, 'items');
            await addDocumentNonBlocking(collectionRef, dataToSave);
            toast({ title: 'Éxito', description: 'Ítem creado correctamente.' });
        }
        onSuccess?.();
    } catch (error: any) {
      console.error('Error saving item: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: error.message || 'Ocurrió un error al guardar el ítem.',
      });
    }
  };
  
  const isProcessing = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Código</FormLabel>
                    <FormControl>
                        <Input placeholder="Ej: 1.1.1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nombre del Ítem</FormLabel>
                    <FormControl>
                        <Input placeholder="Asignación de persona que diseña el SG-SST" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
            control={form.control}
            name="descripcion"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                    <Textarea placeholder="Describa el requerimiento del ítem..." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="nivelesRiesgo"
            render={({ field }) => (
                <FormItem>
                <div className="mb-4">
                    <FormLabel className="text-base">Niveles de Riesgo Aplicables</FormLabel>
                    <FormDescription>
                        Seleccione uno o más niveles de riesgo a los que aplica este ítem.
                    </FormDescription>
                </div>
                <div className="flex flex-wrap gap-4">
                    {riskLevels.map((level) => (
                    <FormField
                        key={level.id}
                        control={form.control}
                        name="nivelesRiesgo"
                        render={({ field }) => {
                        return (
                            <FormItem
                                key={level.id}
                                className="flex flex-row items-center space-x-2 space-y-0"
                            >
                                <FormControl>
                                <Checkbox
                                    checked={field.value?.includes(level.id)}
                                    onCheckedChange={(checked) => {
                                        const currentValue = field.value || [];
                                        return checked
                                            ? field.onChange([...currentValue, level.id])
                                            : field.onChange(
                                                currentValue?.filter(
                                                (value) => value !== level.id
                                                )
                                            )
                                    }}
                                />
                                </FormControl>
                                <FormLabel className="font-normal">
                                    {level.label}
                                </FormLabel>
                            </FormItem>
                        )
                        }}
                    />
                    ))}
                </div>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="numeroTrabajadoresMinimo"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nº Mínimo de Trabajadores</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormDescription>Use 0 si no hay mínimo.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="numeroTrabajadoresMaximo"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nº Máximo de Trabajadores</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormDescription>Use 99999 si no hay máximo.</FormDescription>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
            control={form.control}
            name="activo"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                    <FormLabel>Ítem Activo</FormLabel>
                    <FormDescription>
                        Si está inactivo, no se sugerirá a ninguna empresa.
                    </FormDescription>
                </div>
                <FormControl>
                    <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    />
                </FormControl>
                </FormItem>
            )}
            />

        
        <Button type="submit" disabled={isProcessing} className="w-full">
          {isProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            isEditing ? <Save className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />
          )}
          {isProcessing ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Añadir Ítem')}
        </Button>
      </form>
    </Form>
  );
}
