'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import {
  PlusCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Building,
} from 'lucide-react';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, doc, deleteDoc } from 'firebase/firestore';
import { Company } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';

function CompaniesTableSkeleton() {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>NIT</TableHead>
            <TableHead>Nivel de Riesgo</TableHead>
            <TableHead>
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(3)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-5 w-32" /></TableCell>
              <TableCell><Skeleton className="h-5 w-24" /></TableCell>
              <TableCell><Skeleton className="h-5 w-16" /></TableCell>
              <TableCell><Skeleton className="h-8 w-8" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

export default function CompaniesPage() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const companiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // This query fetches all companies. Security rules will enforce access.
    return collection(firestore, 'empresas');
  }, [firestore]);

  const { data: companies, isLoading } = useCollection<Company>(companiesQuery);

  const handleDeleteCompany = async (companyId: string) => {
    if (!firestore) return;
    setIsDeleting(true);
    try {
        const companyDocRef = doc(firestore, 'empresas', companyId);
        await deleteDoc(companyDocRef);
        toast({
            title: 'Empresa Eliminada',
            description: 'La empresa ha sido eliminada correctamente.',
        });
    } catch (error) {
        console.error("Error deleting company: ", error);
        toast({
            variant: "destructive",
            title: 'Error',
            description: 'No se pudo eliminar la empresa. Intente de nuevo.',
        });
    } finally {
        setIsDeleting(false);
    }
  };

  if (isUserLoading) {
    return (
        <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Gestión de Empresas
        </h1>
        <Button asChild>
          <Link href="/dashboard/empresas/nueva">
            <PlusCircle className="h-4 w-4 mr-2" />
            Crear Empresa
          </Link>
        </Button>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Mis Empresas</CardTitle>
          <CardDescription>
            Seleccione una empresa para ver su dashboard o realice acciones de gestión.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && !companies ? (
            <CompaniesTableSkeleton />
          ) : companies && companies.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>NIT</TableHead>
                  <TableHead>Nivel de Riesgo</TableHead>
                  <TableHead>
                    <span className="sr-only">Acciones</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell className="font-medium">
                        <Link href={`/dashboard/empresas/${company.id}`} className="hover:underline">
                            {company.nombre}
                        </Link>
                    </TableCell>
                    <TableCell>{company.nit}</TableCell>
                    <TableCell>
                      <Badge variant="outline">Riesgo {company.nivelRiesgo}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/empresas/${company.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Ver Dashboard
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/empresas/${company.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </Link>
                          </DropdownMenuItem>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem
                                    onSelect={(e) => e.preventDefault()}
                                    className="text-destructive"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Eliminar
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta acción no se puede deshacer. Esto eliminará permanentemente la
                                    empresa y todos sus datos asociados de nuestros servidores.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => handleDeleteCompany(company.id)}
                                    disabled={isDeleting}
                                    className="bg-destructive hover:bg-destructive/90"
                                >
                                    {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Sí, eliminar
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <Building className="w-16 h-16 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No hay empresas registradas</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    Empiece por crear su primera empresa para gestionarla.
                </p>
                <Button asChild className="mt-4">
                    <Link href="/dashboard/empresas/nueva">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Crear Primera Empresa
                    </Link>
                </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
