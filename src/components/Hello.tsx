import { getTranslations } from 'next-intl/server';
import { Sponsors } from './Sponsors';

export const Hello = async () => {
  const t = await getTranslations('Dashboard');

  return (
    <>
      <p>
        👋 Welcome to your dashboard!
      </p>
      <p>
        {t.rich('alternative_message', {
          url: () => (
            <a
              className="text-blue-700 hover:border-b-2 hover:border-blue-700"
              href="#"
            >
              Tambola Pro
            </a>
          ),
        })}
      </p>
      <Sponsors />
    </>
  );
};
