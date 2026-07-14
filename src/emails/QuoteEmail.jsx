import React from 'react';
import { Section, Row, Column, Heading, Text, Hr, Link } from '@react-email/components';
import EmailLayout, { brand } from './components/EmailLayout.jsx';

/**
 * Email interne envoyé à sales@veilonne.com quand un visiteur
 * soumet le formulaire de demande de devis.
 */

function Field({ label, value, href }) {
  if (!value) return null;
  return (
    <Row style={{ marginBottom: '10px' }}>
      <Column style={{ width: '160px', verticalAlign: 'top' }}>
        <Text style={{ color: brand.muted, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', margin: 0 }}>
          {label}
        </Text>
      </Column>
      <Column>
        <Text style={{ color: brand.dark, fontSize: '15px', fontWeight: 600, margin: 0 }}>
          {href ? (
            <Link href={href} style={{ color: brand.dark, textDecoration: 'underline' }}>
              {value}
            </Link>
          ) : (
            value
          )}
        </Text>
      </Column>
    </Row>
  );
}

export default function QuoteEmail({
  fullName = 'Jean Dupont',
  email = 'jean.dupont@example.com',
  phone = '+241 00 00 00 00',
  company = '',
  service = '',
  message = '',
  receivedAt = '',
  logoSrc,
}) {
  return (
    <EmailLayout preview={`Nouvelle demande de devis de ${fullName}`} {...(logoSrc ? { logoSrc } : {})}>
      <Text style={{ color: brand.accent, fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', margin: '0 0 8px' }}>
        Demande de devis
      </Text>
      <Heading as="h1" style={{ color: brand.dark, fontSize: '22px', lineHeight: '30px', margin: '0 0 6px' }}>
        Nouvelle demande reçue
      </Heading>
      {receivedAt ? (
        <Text style={{ color: brand.muted, fontSize: '13px', margin: '0 0 24px' }}>
          Reçue le {receivedAt} via le formulaire du site veilonne.com
        </Text>
      ) : null}

      <Section style={{ backgroundColor: brand.bg, borderRadius: '10px', padding: '20px 24px' }}>
        <Field label="Nom complet" value={fullName} />
        <Field label="Email" value={email} href={`mailto:${email}`} />
        <Field label="Téléphone" value={phone} href={`tel:${phone.replace(/[^+\d]/g, '')}`} />
        <Field label="Entreprise" value={company} />
        <Field label="Service" value={service} />
      </Section>

      {message ? (
        <>
          <Hr style={{ borderColor: brand.border, margin: '24px 0' }} />
          <Text style={{ color: brand.muted, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 8px' }}>
            Message
          </Text>
          <Text style={{ color: brand.text, fontSize: '15px', lineHeight: '24px', margin: 0, whiteSpace: 'pre-wrap' }}>
            {message}
          </Text>
        </>
      ) : null}

      <Hr style={{ borderColor: brand.border, margin: '24px 0' }} />
      <Text style={{ color: brand.muted, fontSize: '13px', lineHeight: '20px', margin: 0 }}>
        Vous pouvez répondre directement à cet email : la réponse sera adressée à {fullName}.
      </Text>
    </EmailLayout>
  );
}
