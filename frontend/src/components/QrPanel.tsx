import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Renders a raw QR string onto a white card. The light background is required -
 * WhatsApp will not scan a dark-on-dark code.
 */
export function QrPanel({ value, size = 148 }: { value: string; size?: number }) {
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSource(null);

    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) {
          setSource(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSource(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  return (
    <div
      className="grid place-items-center rounded-xl bg-white p-2.5"
      style={{ width: size + 20, height: size + 20 }}
    >
      {source ? (
        <img
          src={source}
          alt="WhatsApp link QR code"
          width={size}
          height={size}
          className="block"
        />
      ) : (
        <div className="skeleton rounded-md" style={{ width: size, height: size }} />
      )}
    </div>
  );
}