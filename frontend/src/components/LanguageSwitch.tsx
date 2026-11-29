import { Globe2 } from 'lucide-react';
import { setLanguage, t, useLanguage } from '../lib/i18n';
import css from '../App.module.css';

/** 中文 / EN toggle, shown in the top bar and on the sign-in page. */
export function LanguageSwitch() {
  const language = useLanguage();
  return (
    <div className={css.languageControl}>
      <Globe2 size={16} />
      <div role="group" aria-label={t('界面语言')}>
        <button
          type="button"
          lang="zh-CN"
          aria-pressed={language === 'zh'}
          onClick={() => setLanguage('zh')}
        >
          中文
        </button>
        <button
          type="button"
          lang="en"
          aria-pressed={language === 'en'}
          onClick={() => setLanguage('en')}
        >
          EN
        </button>
      </div>
    </div>
  );
}
