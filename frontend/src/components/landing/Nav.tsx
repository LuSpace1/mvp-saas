import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export const Nav = () => {
  const { t, i18n } = useTranslation();

  const toggleLang = () => {
    const newLang = i18n.language === 'es' ? 'en' : 'es';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="fixed top-0 left-0 w-full z-50 px-[4%] py-4">
      <nav className="max-w-[1200px] mx-auto bg-bg/90 border-[1.5px] border-border rounded-full px-6 py-3 flex items-center justify-between shadow-[0_4px_30px_rgba(0,0,0,0.04)]">
        <div className="font-serif text-[1.4rem] font-bold text-text tracking-tight">MiniMenu</div>
        <ul className="hidden md:flex items-center gap-8 list-none m-0 p-0">
          <li><a href="#products" className="text-muted text-[0.88rem] font-medium hover:text-brand transition-colors">{t('nav.products')}</a></li>
          <li><a href="#how-it-works" className="text-muted text-[0.88rem] font-medium hover:text-brand transition-colors">{t('nav.how_it_works')}</a></li>
          <li><a href="#plans" className="text-muted text-[0.88rem] font-medium hover:text-brand transition-colors">{t('nav.plans')}</a></li>
        </ul>
        <div className="flex items-center gap-3">
          <button onClick={toggleLang} className="text-muted text-[0.78rem] font-semibold hover:text-text transition-colors">
            {i18n.language.toUpperCase()}
          </button>
          <ThemeToggle className="h-8 w-8 text-muted hover:text-brand" />
          <Link to="/admin/login" className="inline-flex items-center justify-center bg-transparent text-rose border-[1.5px] border-rose rounded-full px-4 py-1.5 font-sans text-[0.78rem] font-semibold cursor-pointer hover:bg-rose hover:text-bg transition-all">
            {t('nav.login')}
          </Link>
          <button className="bg-gold text-white border-none rounded-full px-5 py-2.5 font-sans text-[0.86rem] font-semibold cursor-pointer hover:-translate-y-[2px] hover:shadow-[0_10px_30px_rgba(8,77,11,0.28)] transition-all">
            {t('nav.demo')}
          </button>
        </div>
      </nav>
    </div>
  );
};
