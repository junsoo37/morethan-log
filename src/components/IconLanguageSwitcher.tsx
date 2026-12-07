import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import styles from './ToggleLanguageSwitcher.module.css';
import usePageLanguage from 'src/hooks/usePageLanguage';
import { findTwinSlug } from 'src/libs/utils/seo';

const ToggleLanguageSwitcher = () => {
  const router = useRouter();
  const { language, post, posts } = usePageLanguage();
  const [isEnglish, setEnglish] = useState(false);

  useEffect(() => {
    setEnglish(language === 'en');
  }, [language]);

  const toggleLanguage = () => {
    const newLanguage = isEnglish ? 'ko' : 'en';

    // On a post with a translation, open the translated post at its canonical,
    // unprefixed URL rather than the same post under the other locale prefix.
    const twinSlug = post && findTwinSlug(post, posts);
    if (twinSlug) {
      router.push(`/${twinSlug}`, undefined, { locale: false });
      return;
    }

    router.push(router.pathname, router.asPath, { locale: newLanguage });
  };

  return (
    <div className={styles.toggleSwitch} onClick={toggleLanguage}>
      <div className={`${styles.languageOption} ${isEnglish ? styles.active : ''}`}>
        <span className={styles.languageText}>English</span>
      </div>
      <div className={`${styles.languageOption} ${!isEnglish ? styles.active : ''}`}>
        <span className={styles.languageText}>한국어</span>
      </div>
    </div>
  );
};

export default ToggleLanguageSwitcher;
