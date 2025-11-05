
import { CompanyForm } from '@/components/company/company-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { use } from 'react';

export default function EditCompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          {/* Go back to the specific company dashboard */}
          <Link href={`/dashboard/empresas/${id}`}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Volver</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Datos de la Empresa
        </h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Información de la Empresa</CardTitle>
          <CardDescription>
            Aquí puede visualizar y modificar la información de la empresa.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CompanyForm companyId={id} />
        </CardContent>
      </Card>
    </div>
  );
}
