'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useFirestore, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';

const formSchema = z.object({
  anio: z.coerce.number().int().min(2000, 'El año debe ser 2000 o posterior.'),
  mes: z.coerce.number().int().min(1).max(12),
  accidentes: z.coerce.number().int().min(0, 'No puede ser un número negativo.'),
  ausentismo: z.coerce.number().int().min(0, 'No puede ser un número negativo.'),
  incapacidades: z.coerce.number().int().min(0, 'No puede ser un número negativo.'),
});

type FormValues = z.infer<typeof formSchema>;

interface StatisticsFormProps {
  companyId: string;
}

export function StatisticsForm({ companyId }: StatisticsFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      anio: currentYear,
      mes: currentMonth,
      accidentes: 0,
      ausentismo: 0,
      incapacidades: 0,
    },
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
    setError
  } = form;

  const onSubmit = async (data: FormValues) => {
    if (!companyId || !user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'ID de la empresa o usuario no encontrado.',
      });
      return;
    }

    try {
      const collectionRef = collection(firestore, 'empresas', companyId, 'estadisticas');
      
      // Check if stats for this period already exist
      const q = query(collectionRef, where('anio', '==', data.anio), where('mes', '==', data.mes));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setError('mes', { type: 'manual', message: 'Ya existen estadísticas para este periodo.' });
        toast({
          variant: 'destructive',
          title: 'Periodo Duplicado',
          description: 'Ya se han registrado estadísticas para este mes y año.',
        });
        return;
      }
      
      const dataToCreate = {
        ...data,
        empresaId: companyId,
        userId: user.uid,
      };

      await addDocumentNonBlocking(collectionRef, dataToCreate);
      
      toast({
        title: 'Éxito',
        description: 'Estadísticas del periodo guardadas correctamente.',
      });
      reset(); // Reset form to default values
    } catch (error) {
      console.error('Error saving statistics: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: 'Ocurrió un error al guardar las estadísticas.',
      });
    }
  };

  const months = [
    { value: 1, label: 'Enero' }, { value: 2, label: 'Febrero' }, { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' }, { value: 5, label: 'Mayo' }, { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' }, { value: 11, label: 'Noviembre' }, { value: 12, label: 'Diciembre' }
  ];

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="anio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Año</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="2024" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="mes"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Mes</FormLabel>
                <Select onValueChange={value => field.onChange(Number(value))} value={String(field.value)}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccione un mes" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {months.map(month => (
                            <SelectItem key={month.value} value={String(month.value)}>{month.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        </div>
        <FormField
          control={form.control}
          name="accidentes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nº de Accidentes</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ausentismo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Días de Ausentismo</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="incapacidades"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Días de Incapacidades</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <PlusCircle className="mr-2 h-4 w-4" />
          )}
          Añadir Registro
        </Button>
      </form>
    </Form>
  );
}

    