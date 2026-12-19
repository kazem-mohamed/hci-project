import { Link } from 'react-router-dom';
import { ArrowUpRight, Languages, Moon, UserRound } from 'lucide-react';
import { PageIntro } from '../../components/ui/Primitives.Profile';
import { RadioGroup } from '../../components/inputs/ChoiceFields.Profile';
import { usePreferences } from '../../context/PreferencesContext';
import { useText } from '../../i18n/messages';
import type { Language, Theme } from '../../types/domain';
import { useProductPath } from '../../utils/productPath';
import { ProfileDetailsForm } from './ProfileEditDialog';
import { SecurityForm } from './SecurityForm';

export function SettingsPage() {
  const { language, theme, setLanguage, setTheme } = usePreferences();
  const { t, pick } = useText();
  const path = useProductPath();
  return <div className="grid gap-6">
    <PageIntro eyebrow={pick('YOUR ACCOUNT', 'حسابك')} title={pick('Account settings.', 'إعدادات الحساب.')} lead={pick('Update your details and choose how Campus Flow looks and reads.', 'حدّث بيانات حسابك واختر مظهر كامبس فلو ولغته.')} />
    <section className="rounded-2xl border border-stroke bg-surface p-7 max-[680px]:p-5"><div className="mb-6 flex items-start gap-4 border-b border-stroke pb-6"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><UserRound size={23} /></span><div><span className="text-[10px] font-semibold tracking-[.12em] text-brand">{pick('ACCOUNT DETAILS', 'بيانات الحساب')}</span><h2 className="mb-1 mt-2 text-xl font-medium text-content">{pick('Your information', 'معلوماتك الشخصية')}</h2><p className="m-0 text-xs text-muted">{pick('Keep your identity and academic details up to date.', 'حدّث بياناتك الشخصية والدراسية من هنا.')}</p></div></div><ProfileDetailsForm /></section>
    <SecurityForm />
    <div className="mt-6"><span className="text-[10px] font-semibold tracking-[.12em] text-brand">{pick('APPEARANCE & PREFERENCES', 'المظهر والتفضيلات')}</span><h2 className="mb-1 mt-2 text-2xl font-medium tracking-tight text-content">{pick('Make it feel yours.', 'اضبطها بطريقتك.')}</h2><p className="m-0 text-sm text-muted">{pick('Language and appearance changes save as soon as you choose them.', 'تُحفظ تغييرات اللغة والمظهر فور اختيارها.')}</p></div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2"><section className="rounded-2xl border border-stroke bg-surface p-6"><div className="mb-5 flex items-start gap-3 [&>span]:grid [&>span]:size-10 [&>span]:shrink-0 [&>span]:place-items-center [&>span]:rounded-xl [&>span]:bg-brand/10 [&>span]:text-brand [&_h3]:m-0 [&_h3]:text-base [&_h3]:font-medium [&_p]:mb-0 [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted"><span><Languages size={22} /></span><div><h3>{t('language')}</h3><p>{pick('Choose the language and reading direction.', 'اختر اللغة واتجاه القراءة.')}</p></div></div><RadioGroup label={t('language')} value={language} onChange={value => setLanguage(value as Language)} options={[{ value: 'en', label: t('english'), description: 'LTR' }, { value: 'ar', label: t('arabic'), description: 'RTL' }]} /></section><section className="rounded-2xl border border-stroke bg-surface p-6"><div className="mb-5 flex items-start gap-3 [&>span]:grid [&>span]:size-10 [&>span]:shrink-0 [&>span]:place-items-center [&>span]:rounded-xl [&>span]:bg-brand/10 [&>span]:text-brand [&_h3]:m-0 [&_h3]:text-base [&_h3]:font-medium [&_p]:mb-0 [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted"><span><Moon size={22} /></span><div><h3>{t('appearance')}</h3><p>{pick('Switch between the two approved color modes.', 'بدّل بين الوضعين المعتمدين للألوان.')}</p></div></div><RadioGroup label={t('theme')} value={theme} onChange={value => setTheme(value as Theme)} options={[{ value: 'dark', label: t('dark') }, { value: 'light', label: t('light') }]} /></section></div>
    <div className="flex items-center gap-4 rounded-2xl border border-stroke bg-surface p-5 max-[640px]:flex-wrap"><span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><UserRound size={21} /></span><div className="min-w-0 flex-1"><strong className="text-sm font-semibold text-content">{pick('Profile photos and cover', 'صور الملف الشخصي والغلاف')}</strong><p className="mb-0 mt-1 text-xs text-muted">{pick('Add or change your profile and cover photos on your profile page.', 'أضف أو غيّر صورة حسابك وصورة الغلاف من صفحة البروفايل.')}</p></div><Link className="inline-flex min-h-9 items-center gap-2 rounded-full border border-stroke px-3 text-xs font-semibold text-brand transition hover:border-brand" to={path('/profile')}>{t('profile')}<ArrowUpRight size={17} /></Link></div>
  </div>;
}
