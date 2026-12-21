import { useEffect, useMemo, useState } from 'react';
import { loadSdk, type SitrSdk } from './sdk';
import './sitr.css';

type Lang = 'ar' | 'en';
type Tab = 'account' | 'learn' | 'tools' | 'about';

const SDK_VERSION = '2.0.1';
const SDK_FNS = ['createUserKeyring', 'getUserPublicKeysFromKeyring', 'encodePayAddress', 'isValidPayAddress'];
const REPO = 'https://github.com/experimentt278-code/sitr';
const GUIDE = `${REPO}/blob/main/ar-integration-guide.md`;
const EVIDENCE = `${REPO}/blob/main/docs/evidence.md`;
const ISSUE = 'https://github.com/anoma/anoma-app-sdk/issues/89';

const T = {
  ar: {
    name: 'سِتر',
    tag: 'مدفوعات خاصة بالعربية',
    tabs: { account: 'حسابي', learn: 'ما تراه الشبكة', tools: 'أدوات', about: 'ما يعمل وما لا يعمل' },
    create: 'أنشئ حسابك',
    createSub: 'لا حاجة إلى عبارة استرداد. يُنشأ المفتاح على جهازك ولا يغادره.',
    createBtn: 'إنشاء حساب بمفاتيح خاصة',
    address: 'عنوان الدفع',
    copy: 'نسخ',
    copied: 'تم النسخ',
    fresh: 'إنشاء عنوان جديد',
    warnNoFunds: 'هذا حساب يحتوي على مفاتيح فقط، وليس حسابًا به رصيد. لا يمكن إرسال الأموال أو استلامها من خلال هذه الواجهة.',
    integTitle: 'التكامل مع AnomaPay',
    integVer: 'الحزمة البرمجية',
    integFns: 'الدوال التي تستخدمها الواجهة فعليًا من الحزمة البرمجية',
    integReal: 'بيانات فعلية تُنشأ أو تُحسب الآن في متصفحك: المفاتيح، وعنوان الدفع، والتحقق من صحة العناوين.',
    integNot: 'ما لا يحدث هنا: لا إرسال للأموال، ولا استلام لها، ولا قراءة للرصيد. لا يوجد اتصال بخدمة خلفية، لأن الحزمة البرمجية المنشورة لا تتضمن عميلًا للاتصال بها.',
    integIssue: 'سؤال مفتوح للمشرفين على الحزمة البرمجية',
    demoTitle: 'تجربة متكاملة من البداية إلى النهاية',
    demoSub: 'أنشئ حسابًا ثانيًا ليكون حساب المستلم، ثم تحقّق من عنوانه. الخطوة الأخيرة، وهي تحويل الأموال، غير متاحة، وسنوضح ذلك عند الوصول إليها.',
    demoMake: 'أنشئ حساب المستلم',
    demoRecipient: 'عنوان المستلم',
    demoValid: 'التحقق من العنوان',
    demoValidOk: 'عنوان صالح',
    demoValidNo: 'غير صالح',
    demoStep3: 'جرّب خطوة إرسال الأموال',
    demoOut: 'لا تتم أي عملية تحويل. لا يُرسل أي مبلغ ولا يُخصم أي رصيد. الحزمة البرمجية المنشورة (2.0.1) لا تتضمن عميلًا للاتصال بالخدمة الخلفية، والنطاقات المذكورة في التوثيق لا تستجيب. أي واجهة تعرض رسالة «تم الدفع» في هذه المرحلة تعرض معلومة غير صحيحة.',
    storageNote: 'مكان حفظ المفتاح: في هذا المتصفح فقط، داخل localStorage تحت الاسم sitr:seed. لا يُرسل المفتاح إلى أي خادم. يؤدي مسح بيانات المتصفح أو الضغط على الزر أدناه إلى حذف الحساب والعنوان نهائيًا، ولا يمكن استعادتهما.',
    resetBtn: 'امسح هذا الحساب من المتصفح',
    learnTitle: 'الدفعة نفسها، من منظورين',
    learnSub: 'على السلسلة العامة، يستطيع الجميع معرفة مَن أرسل الأموال، والمبلغ المُرسل، والمستلم. داخل المجمّع المحمي، تُخفى هذه التفاصيل، لكن تظل عمليات الإيداع والسحب مكشوفة على السلسلة.',
    publicTitle: 'تحويل علني على السلسلة العامة',
    shieldedTitle: 'تحويل عبر AnomaPay داخل المجمّع المحمي',
    rows: ['المرسل', 'المبلغ', 'المستلم', 'سجل المعاملات'],
    pubVals: ['مكشوف', 'مكشوف', 'مكشوف', 'مكشوف'],
    privVals: ['مخفي', 'مخفي', 'مخفي', 'مخفي'],
    depositNote: 'تظهر عمليتا الإيداع (mint) والسحب (burn) على السلسلة، بما في ذلك عنوان الإيداع وعنوان السحب. أما ما يحدث داخل المجمّع فيظل مخفيًا.',
    poolNote: 'المجمّع المحمي: إجمالي الأرصدة مكشوف للجميع، لكن هويات أصحابها غير مكشوفة.',
    toolsTitle: 'أدوات AnomaPay',
    toolsSub: 'أداة صغيرة نستخدمها بأنفسنا، ونوفرها لكل من يطوّر تطبيقات على هذه الشبكة.',
    validateLabel: 'تحقّق من عنوان الدفع',
    validateBtn: 'تحقّق',
    validYes: 'عنوان صالح',
    validNo: 'غير صالح',
    checkLabel: 'هل تستجيب عناوين نقاط النهاية المذكورة في التوثيق؟',
    checkBtn: 'افحص',
    checking: 'جارٍ التحقّق…',
    works: 'ما يعمل الآن',
    worksList: ['إنشاء مفاتيح الحساب في المتصفح', 'اشتقاق عنوان الدفع', 'التحقّق من صحة عنوان الدفع'],
    notWorks: 'ما لا يعمل',
    notWorksList: ['قراءة الرصيد', 'الإرسال والاستلام', 'سحب الأموال'],
    why: 'الحزمة البرمجية AnomaPay المنشورة (2.0.1) لا تتضمن عميلًا للاتصال بالخدمة الخلفية، والنطاقات المذكورة في التوثيق لا تستجيب. لذلك لا يمكن إجراء تحويل حقيقي للأموال من خلال هذه الواجهة.',
    honest: 'هذا عرض تجريبي للمسابقة، وليس منتجًا جاهزًا للاستخدام. نوضح بصراحة ما يعمل وما لا يعمل.',
    hubTitle: 'كل شيء في مكان واحد',
    hubRepo: 'الشيفرة',
    hubGuide: 'دليل التكامل باللغة العربية',
    hubEvidence: 'الدليل على انقطاع الخدمة الخلفية',
    hubIssue: 'سؤال للمشرفين',
  },
  en: {
    name: 'Sitr',
    tag: 'Private payments, in Arabic',
    tabs: { account: 'Account', learn: 'What the chain sees', tools: 'Tools', about: 'What works' },
    create: 'Create your account',
    createSub: 'No seed phrase. The key is derived on your device and never leaves it.',
    createBtn: 'Create a private account',
    address: 'Pay address',
    copy: 'Copy',
    copied: 'Copied',
    fresh: 'New address',
    warnNoFunds: 'This is a keyring, not a funded account. This front end cannot send or receive money yet.',
    integTitle: 'AnomaPay integration',
    integVer: 'Package',
    integFns: 'SDK functions actually called',
    integReal: 'Real values computed in your browser right now: the keyring, the pay address, and address validation.',
    integNot: 'What does not happen here: no send, no receive, no balance read. There is no backend connection, because the published SDK has no client for one.',
    integIssue: 'Open question to the SDK maintainers',
    demoTitle: 'An end-to-end run',
    demoSub: 'Create a second account as the recipient and validate its address. The last step, the transfer, is not available, and we say so at the step itself.',
    demoMake: 'Create the recipient',
    demoRecipient: 'Recipient address',
    demoValid: 'Validate the address',
    demoValidOk: 'Valid address',
    demoValidNo: 'Not valid',
    demoStep3: 'Try the transfer step',
    demoOut: 'No transfer. Nothing is sent and nothing is charged. The published SDK (2.0.1) has no backend client, and the hosts named in its docs do not respond. Any interface that shows "payment sent" here would be lying to you.',
    storageNote: 'Where the key is kept: in this browser only, in localStorage under sitr:seed. It is never sent to a server. Clearing browser data or pressing the button below destroys the account and its address permanently.',
    resetBtn: 'Clear this account from the browser',
    learnTitle: 'The same payment, two views',
    learnSub: 'On a transparent chain everyone sees who paid, how much and to whom. Inside the shielded pool those details are hidden, but deposits and withdrawals remain visible on chain.',
    publicTitle: 'A normal on-chain transfer',
    shieldedTitle: 'A transfer through AnomaPay',
    rows: ['Sender', 'Amount', 'Recipient', 'History'],
    pubVals: ['visible', 'visible', 'visible', 'visible'],
    privVals: ['hidden', 'hidden', 'hidden', 'hidden'],
    depositNote: 'Mint (deposit) and burn (withdraw) are public: the depositing address and the withdrawing address are visible. What is hidden is what happens inside the pool.',
    poolNote: 'Shielded pool: the total is public, the owners are not.',
    toolsTitle: 'AnomaPay tools',
    toolsSub: 'A small tool we needed, published for anyone building on the network.',
    validateLabel: 'Validate a pay address',
    validateBtn: 'Validate',
    validYes: 'Valid address',
    validNo: 'Not valid',
    checkLabel: 'Do the documented endpoints answer?',
    checkBtn: 'Check',
    checking: 'Checking…',
    works: 'What works now',
    worksList: ['Key creation in the browser', 'Pay address derivation', 'Pay address validation'],
    notWorks: 'What does not work',
    notWorksList: ['Reading a balance', 'Sending and receiving', 'Withdrawing'],
    why: 'The published AnomaPay SDK (2.0.1) has no backend client, and the hosts named in its docs do not respond. So there is no live transfer from this front end.',
    honest: 'A contest demo, not a product. We say plainly what runs and what does not.',
    hubTitle: 'Everything in one place',
    hubRepo: 'Source code',
    hubGuide: 'Arabic integration guide',
    hubEvidence: 'Evidence for the backend gap',
    hubIssue: 'Question to the maintainers',
  },
} as const;

const SEED_KEY = 'sitr:seed';

function toB64(u8: Uint8Array) {
  return btoa(String.fromCharCode(...u8));
}
function fromB64(s: string) {
  return Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
}

export default function App() {
  const [sdk, setSdk] = useState<SitrSdk | null>(null);
  const [lang, setLang] = useState<Lang>('ar');
  const [seed, setSeed] = useState<string | null>(null);
  const [recSeed, setRecSeed] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('account');
  const [copied, setCopied] = useState(false);
  const [transferTried, setTransferTried] = useState(false);
  const [probe, setProbe] = useState<string>('');
  const [probeAddr, setProbeAddr] = useState<string>('');
  const [probeResult, setProbeResult] = useState<string>('');
  const c = T[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    const s = localStorage.getItem(SEED_KEY);
    if (s) setSeed(s);
    loadSdk().then(setSdk).catch(() => setSdk(null));
  }, []);

  function derive(s: string | null) {
    if (!s || !sdk) return null;
    try {
      const keyring = sdk.createUserKeyring(fromB64(s));
      return sdk.encodePayAddress(sdk.getUserPublicKeysFromKeyring(keyring));
    } catch {
      return null;
    }
  }

  const address = useMemo(() => derive(seed), [seed, sdk]);
  const recipient = useMemo(() => derive(recSeed), [recSeed, sdk]);
  const recipientValid = useMemo(() => {
    if (!recipient || !sdk) return null;
    try {
      return sdk.isValidPayAddress(recipient);
    } catch {
      return false;
    }
  }, [recipient, sdk]);

  function create() {
    const s = toB64(crypto.getRandomValues(new Uint8Array(32)));
    localStorage.setItem(SEED_KEY, s);
    setSeed(s);
    setRecSeed(null);
    setTransferTried(false);
  }

  function makeRecipient() {
    setRecSeed(toB64(crypto.getRandomValues(new Uint8Array(32))));
    setTransferTried(false);
  }

  function reset() {
    localStorage.removeItem(SEED_KEY);
    setSeed(null);
    setRecSeed(null);
    setTransferTried(false);
  }

  async function copy() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  function validate() {
    if (!sdk) return;
    try {
      const ok = sdk.isValidPayAddress(probeAddr.trim());
      setProbeResult(ok ? c.validYes : c.validNo);
    } catch {
      setProbeResult(c.validNo);
    }
  }

  async function checkEndpoints() {
    setProbe(c.checking);
    const urls = ['https://backend.anoma.money/', 'https://indexer.anoma.money/'];
    const lines: string[] = [];
    for (const u of urls) {
      try {
        const r = await fetch(u, { signal: AbortSignal.timeout(6000) });
        lines.push(`${u} → HTTP ${r.status}`);
      } catch {
        lines.push(`${u} → no response`);
      }
    }
    setProbe(lines.join(' · '));
  }

  const integration = (
    <section className="card">
      <h2>{c.integTitle}</h2>
      <p className="muted small">
        {c.integVer}: <code>@anomaorg/anoma-app-sdk@{SDK_VERSION}</code>
      </p>
      <p className="muted small">{c.integFns}:</p>
      <ul className="fns">
        {SDK_FNS.map((f) => <li key={f}><code>{f}</code></li>)}
      </ul>
      <p className="muted small">{c.integReal}</p>
      <p className="warn small">{c.integNot}</p>
      <p className="muted small">
        {c.integIssue}: <a href={ISSUE} target="_blank" rel="noreferrer">{ISSUE}</a>
      </p>
    </section>
  );

  return (
    <div className="app" dir={dir}>
      <header className="top">
        <div className="brand">
          <span className="mark">◐</span>
          <span className="name">{c.name}</span>
          <span className="tag">{c.tag}</span>
        </div>
        <button className="ghost" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          {lang === 'ar' ? 'EN' : 'ع'}
        </button>
      </header>

      {!address ? (
        <>
          <section className="card hero">
            <h1>{c.create}</h1>
            <p className="muted">{c.createSub}</p>
            <button className="primary" onClick={create}>{c.createBtn}</button>
          </section>
          {integration}
        </>
      ) : (
        <>
          <nav className="tabs">
            {(['account', 'learn', 'tools', 'about'] as Tab[]).map((k) => (
              <button key={k} className={tab === k ? 'tab on' : 'tab'} onClick={() => setTab(k)}>
                {c.tabs[k]}
              </button>
            ))}
          </nav>

          {tab === 'account' && (
            <>
              <section className="card">
                <h2>{c.address}</h2>
                <code className="addr">{address}</code>
                <div className="row">
                  <button className="primary" onClick={copy}>{copied ? c.copied : c.copy}</button>
                  <button className="ghost" onClick={create}>{c.fresh}</button>
                </div>
                <p className="warn small">{c.warnNoFunds}</p>
                <p className="muted small">{c.storageNote}</p>
                <div className="row">
                  <button className="ghost" onClick={reset}>{c.resetBtn}</button>
                </div>
              </section>

              <section className="card">
                <h2>{c.demoTitle}</h2>
                <p className="muted small">{c.demoSub}</p>
                <div className="row">
                  <button className="ghost" onClick={makeRecipient}>{c.demoMake}</button>
                </div>
                {recipient && (
                  <>
                    <p className="muted small">{c.demoRecipient}</p>
                    <code className="addr">{recipient}</code>
                    <p className="small">
                      {c.demoValid}: <b className={recipientValid ? 'pub' : 'no'}>{recipientValid ? c.demoValidOk : c.demoValidNo}</b>
                    </p>
                    <div className="row">
                      <button className="primary" onClick={() => setTransferTried(true)}>{c.demoStep3}</button>
                    </div>
                    {transferTried && <p className="warn">{c.demoOut}</p>}
                  </>
                )}
              </section>

              {integration}
            </>
          )}

          {tab === 'learn' && (
            <section className="card">
              <h2>{c.learnTitle}</h2>
              <p className="muted small">{c.learnSub}</p>
              <div className="grid2">
                <div className="pane">
                  <h3>{c.publicTitle}</h3>
                  <ul>
                    {c.rows.map((r, i) => (
                      <li key={r}><span>{r}</span><b className="pub">{c.pubVals[i]}</b></li>
                    ))}
                  </ul>
                </div>
                <div className="pane">
                  <h3>{c.shieldedTitle}</h3>
                  <ul>
                    {c.rows.map((r, i) => (
                      <li key={r}><span>{r}</span><b className="priv">{c.privVals[i]}</b></li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="muted small">{c.depositNote}</p>
              <p className="muted small">{c.poolNote}</p>
            </section>
          )}

          {tab === 'tools' && (
            <section className="card">
              <h2>{c.toolsTitle}</h2>
              <p className="muted small">{c.toolsSub}</p>
              <label className="field">
                <span>{c.validateLabel}</span>
                <input value={probeAddr} onChange={(e) => setProbeAddr(e.target.value)} dir="ltr" placeholder="3QR4Df4..." />
              </label>
              <div className="row">
                <button className="primary" onClick={validate}>{c.validateBtn}</button>
                {probeResult && <span className="muted small">{probeResult}</span>}
              </div>
              <div className="row">
                <button className="ghost" onClick={checkEndpoints}>{c.checkBtn}</button>
                <span className="muted small" dir="ltr">{probe}</span>
              </div>
            </section>
          )}

          {tab === 'about' && (
            <section className="card">
              <h2>{c.works}</h2>
              <ul className="ok">{c.worksList.map((x) => <li key={x}>{x}</li>)}</ul>
              <h2>{c.notWorks}</h2>
              <ul className="no">{c.notWorksList.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="muted small">{c.why}</p>
              <p className="muted small">{c.honest}</p>
              <h2>{c.hubTitle}</h2>
              <ul>
                <li><a href={REPO} target="_blank" rel="noreferrer">{c.hubRepo}</a></li>
                <li><a href={GUIDE} target="_blank" rel="noreferrer">{c.hubGuide}</a></li>
                <li><a href={EVIDENCE} target="_blank" rel="noreferrer">{c.hubEvidence}</a></li>
                <li><a href={ISSUE} target="_blank" rel="noreferrer">{c.hubIssue}</a></li>
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
