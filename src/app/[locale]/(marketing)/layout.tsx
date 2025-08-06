import { setRequestLocale } from 'next-intl/server';
import { ConditionalLayout } from '@/components/ConditionalLayout';
import { DemoBanner } from '@/components/DemoBanner';

export default async function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  return (
    <>
      <DemoBanner />
      <ConditionalLayout>
        {props.children}
      </ConditionalLayout>
    </>
  );
}
