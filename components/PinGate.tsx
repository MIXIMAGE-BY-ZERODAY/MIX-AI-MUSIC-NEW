import React, { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { createStudioPinSession, verifyStudioPin } from '../services/accessService';

interface Props {
  checking: boolean;
  onAuthorized: () => void;
}

const PinGate: React.FC<Props> = ({ checking, onAuthorized }) => {
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestInFlight = useRef(false);

  useEffect(() => {
    if (!checking) inputRef.current?.focus();
  }, [checking]);

  const verifyPin = async (value: string) => {
    if (requestInFlight.current || value.length !== 6) return;
    requestInFlight.current = true;
    setSubmitting(true);
    setMessage('');
    try {
      if (await verifyStudioPin(value)) {
        createStudioPinSession();
        onAuthorized();
        return;
      }
      setPin('');
      setMessage('PIN ไม่ถูกต้อง ลองอีกครั้ง');
    } catch {
      setPin('');
      setMessage('ตรวจสอบ PIN ไม่สำเร็จ ลองอีกครั้ง');
    } finally {
      requestInFlight.current = false;
      setSubmitting(false);
      inputRef.current?.focus();
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextPin = event.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(nextPin);
    setMessage('');
    if (nextPin.length === 6) void verifyPin(nextPin);
  };

  const iconUrl = `${import.meta.env.BASE_URL}images/site-icon.jpg`;
  const heroUrl = `${import.meta.env.BASE_URL}images/hero-og.jpg`;

  return (
    <main
      className="pin-gate-screen"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(13, 16, 18, 0.84) 0%, rgba(20, 24, 26, 0.72) 55%, rgba(13, 16, 18, 0.9) 100%), url("${heroUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <section className="pin-gate-panel" aria-labelledby="pin-gate-title">
        <div className="pin-gate-stud pin-gate-stud-left" aria-hidden="true" />
        <div className="pin-gate-stud pin-gate-stud-right" aria-hidden="true" />
        <div className="pin-gate-brand">
          <span className="pin-gate-brand-mark overflow-hidden p-0"><img src={iconUrl} alt="MIX IMAGE ART&AUDIO" className="w-full h-full object-cover" /></span>
          <span><strong>MIX IMAGE ART&amp;AUDIO</strong><small>SONGWRITING STUDIO</small></span>
        </div>
        <div className="pin-gate-rule" />
        <div className="pin-gate-icon"><KeyRound size={20} /></div>
        <h1 id="pin-gate-title">พื้นที่ทำงานส่วนตัว</h1>
        <p className="pin-gate-description">ป้อน PIN เพื่อเข้าสู่สตูดิโอแต่งเพลง</p>

        {checking ? (
          <div className="pin-gate-status" role="status">กำลังตรวจสอบเซสชัน…</div>
        ) : (
          <form className="pin-gate-form" onSubmit={(event) => { event.preventDefault(); void verifyPin(pin); }}>
            <label htmlFor="pin-gate-input">PIN 6 หลัก</label>
            <input
              ref={inputRef}
              id="pin-gate-input"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={pin}
              onChange={handleChange}
              disabled={submitting}
              placeholder="••••••"
              aria-describedby="pin-gate-status"
              aria-label="PIN 6 หลัก"
            />
            <p id="pin-gate-status" className={message ? 'pin-gate-status error' : 'pin-gate-status'} aria-live="polite" role={message ? 'alert' : 'status'}>
              {submitting ? 'กำลังตรวจสอบ…' : message || 'ตรวจสอบอัตโนมัติเมื่อกรอกครบ'}
            </p>
          </form>
        )}
        <div className="pin-gate-bottom-rule" />
        <p className="pin-gate-footnote">MIX IMAGE ART&amp;AUDIO · PRIVATE WORKSPACE</p>
      </section>
    </main>
  );
};

export default PinGate;
