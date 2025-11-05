
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Target, Zap, ArrowRight, Building, Activity, FileText, BarChart3, CheckCircle, Award, Menu } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';


export default function LandingPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const heroImage = PlaceHolderImages.find(img => img.id === 'hero-background');
    const whyUsImage = PlaceHolderImages.find(img => img.id === 'why-us-image');


    useEffect(() => {
        if (user && !isUserLoading) {
            router.push('/dashboard');
        }
    }, [user, isUserLoading, router]);


    if (isUserLoading || user) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                {/* Puedes poner un loader aquí si lo deseas */}
            </div>
        );
    }
  return (
    <div className="flex flex-col min-h-screen text-foreground">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-white shadow-sm sticky top-0 z-50">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <Image src="/logo.png?v=3" alt="SmartSST Logo" width={40} height={40} />
          <span className="ml-2 text-xl font-bold text-primary font-headline">SmartSST</span>
        </Link>
        <nav className="ml-auto hidden md:flex items-center gap-4 sm:gap-6">
          <Link
            href="#services"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            prefetch={false}
          >
            Servicios
          </Link>
          <Link
            href="#why-us"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            prefetch={false}
          >
            ¿Por Qué Elegirnos?
          </Link>
          <Link
            href="#contact"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            prefetch={false}
          >
            Contacto
          </Link>
          <Link href="/login" prefetch={false}>
            <Button variant="outline" size="sm">Ingresar</Button>
          </Link>
        </nav>
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden ml-auto">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Abrir menú</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs">
                <nav className="flex flex-col gap-6 text-lg font-medium mt-8">
                <Link href="#" className="flex items-center gap-2" prefetch={false}>
                    <Image src="/logo.png?v=3" alt="SmartSST Logo" width={32} height={32} />
                    <span className="font-bold text-primary">SmartSST</span>
                </Link>
                <Link href="#services" onClick={() => setIsMobileMenuOpen(false)} className="text-muted-foreground hover:text-foreground" prefetch={false}>
                    Servicios
                </Link>
                <Link href="#why-us" onClick={() => setIsMobileMenuOpen(false)} className="text-muted-foreground hover:text-foreground" prefetch={false}>
                    ¿Por Qué Elegirnos?
                </Link>
                <Link href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="text-muted-foreground hover:text-foreground" prefetch={false}>
                    Contacto
                </Link>
                <Link href="/login" prefetch={false} className="pt-4">
                    <Button variant="outline" className="w-full">Ingresar</Button>
                </Link>
                </nav>
            </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40 flex items-center justify-center">
            {heroImage && (
                <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    className="object-cover -z-10"
                    data-ai-hint={heroImage.imageHint}
                    priority
                />
            )}
            <div className="absolute inset-0 bg-black/60" />
            <div className="container px-4 md:px-6 relative z-10">
                <div className="flex flex-col items-center text-center space-y-4 text-white">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline text-white">
                            Garantice un Entorno Laboral Seguro y Cumpla con la Normativa
                        </h1>
                        <p className="max-w-3xl mx-auto text-gray-200 md:text-xl">
                           Ofrecemos una gestión integral y experta del Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST) para su empresa.
                        </p>
                    </div>
                    <div className="flex flex-col gap-2 min-[400px]:flex-row">
                        <Link href="#contact" prefetch={false}>
                            <Button size="lg" variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                                Solicitar Asesoría <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>

        <section id="services" className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm font-medium">Nuestros Servicios</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Soluciones a la Medida de su Empresa</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Nos adaptamos a sus necesidades, ofreciendo desde la implementación completa del SG-SST hasta auditorías y capacitaciones específicas.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
              <div className="grid gap-1 text-center">
                 <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FileText className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold font-headline">Implementación y Documentación</h3>
                <p className="text-muted-foreground">
                  Diseñamos e implementamos su SG-SST desde cero, asegurando el cumplimiento de toda la documentación legal.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Activity className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold font-headline">Auditorías e Inspecciones</h3>
                <p className="text-muted-foreground">
                  Realizamos auditorías internas y externas, e inspecciones periódicas para verificar el cumplimiento y la eficacia del sistema.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <BarChart3 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold font-headline">Medición y Seguimiento</h3>
                <p className="text-muted-foreground">
                  Gestionamos los indicadores de accidentalidad, ausentismo y enfermedades laborales para una mejora continua.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="why-us" className="w-full py-12 md:py-24 lg:py-32 bg-secondary">
          <div className="container px-4 md:px-6">
            <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="space-y-4">
                <div className="inline-block rounded-lg bg-primary text-primary-foreground px-3 py-1 text-sm font-medium">¿Por Qué Elegirnos?</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">Su Aliado Estratégico en Seguridad Laboral</h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Combinamos experiencia, tecnología y un profundo conocimiento normativo para ofrecerle un servicio de SG-SST inigualable.
                </p>
                <ul className="grid gap-4">
                  <li className="flex items-start gap-4">
                    <CheckCircle className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
                    <div>
                      <h4 className="font-semibold">Expertos Certificados</h4>
                      <p className="text-muted-foreground">Nuestro equipo cuenta con las licencias y la experiencia para garantizar un servicio de máxima calidad.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                     <Award className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
                    <div>
                      <h4 className="font-semibold">Tecnología de Vanguardia</h4>
                      <p className="text-muted-foreground">Utilizamos una plataforma digital para optimizar la gestión, el seguimiento y la generación de informes.</p>
                    </div>
                  </li>
                   <li className="flex items-start gap-4">
                     <Target className="mt-1 h-6 w-6 flex-shrink-0 text-primary" />
                    <div>
                      <h4 className="font-semibold">Enfoque Personalizado</h4>
                      <p className="text-muted-foreground">Entendemos que cada empresa es única. Adaptamos el SG-SST a sus procesos, riesgos y tamaño.</p>
                    </div>
                  </li>
                </ul>
              </div>
              {whyUsImage && (
                 <Image
                    src={whyUsImage.imageUrl}
                    width="600"
                    height="700"
                    alt={whyUsImage.description}
                    data-ai-hint={whyUsImage.imageHint}
                    className="mx-auto aspect-[4/5] overflow-hidden rounded-xl object-cover object-center sm:w-full"
                />
              )}
            </div>
          </div>
        </section>

        <section id="contact" className="w-full py-12 md:py-24 lg:py-32 border-t">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                ¿Listo para llevar el SG-SST de su empresa al siguiente nivel?
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Contáctenos para una asesoría y descubra cómo podemos ayudarle a garantizar un entorno de trabajo seguro y cumplir con toda la normativa vigente.
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm space-y-2">
                <Button size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                    Contactar Asesor <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <p className="text-xs text-muted-foreground">Reciba una evaluación inicial sin costo.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-primary text-primary-foreground">
        <div className="container py-6 px-4 md:px-6 flex flex-col sm:flex-row justify-between items-center text-sm">
            <div className='flex items-center gap-2'>
                <Image src="/logo.png?v=3" alt="SmartSST Logo" width={32} height={32} />
                <span className="font-semibold font-headline">SmartSST</span>
            </div>
            <p className="text-xs text-primary-foreground/80 mt-4 sm:mt-0 text-center sm:text-right">Copyright © 2025. Todos los derechos reservados. Diseñado por C & J Soluciones en Ingeniería.</p>
        </div>
      </footer>
    </div>
  );
}
