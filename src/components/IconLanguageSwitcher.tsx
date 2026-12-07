import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import styles from './ToggleLanguageSwitcher.module.css';
import usePostsQuery from 'src/hooks/usePostsQuery';
import { findTwinSlug } from 'src/libs/utils/seo';

const ToggleLanguageSwitcher = () => {
  const router = useRouter();
  const posts = usePostsQuery();
  const [isEnglish, setEnglish] = useState(false);

  const slug = router.query.slug;
  const post =
    typeof slug === 'string' ? posts.find((p) => p.slug === slug) : undefined;

  useEffect(() => {
    // A post's language comes from the post itself: "/x-en" is English even
    // though it is served without the "/en" prefix.
    setEnglish(post ? post.language === 'en' : router.locale === 'en');
  }, [post, router.locale]);

  const toggleLanguage = () => {
    const newLanguage = isEnglish ? 'ko' : 'en';

    // On a post with a translation, open the translated post rather than
    // the same post under the other locale prefix.
    const twinSlug = post && findTwinSlug(post, posts);
    if (twinSlug) {
      router.push(`/${twinSlug}`, undefined, { locale: newLanguage });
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
