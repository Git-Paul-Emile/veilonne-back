import React from 'react';
import { Section, Heading, Text, Hr, Button } from '@react-email/components';
import EmailLayout, { brand } from './components/EmailLayout.jsx';

/**
 * Email de confirmation envoyé au client après sa demande de devis.
 * Objectif : rassurer (demande bien reçue) et donner le délai de réponse.
 */
export default function QuoteConfirmation({
  fullName = 'Jean Dupont',
  service = '',
  logoSrc,
}) {
  return (
    <EmailLayout preview="Votre demande de devis a bien été reçue - Veilonne Group" {...(logoSrc ? { logoSrc } : {})}>
      <Text style={{ color: brand.accent, fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', margin: '0 0 8px' }}>
        Confirmation
      </Text>
      <Heading as="h1" style={{ color: brand.dark, fontSize: '22px', lineHeight: '30px', margin: '0 0 24px' }}>
        Merci pour votre demande, {fullName}
      </Heading>

      <Text style={{ color: brand.text, fontSize: '15px', lineHeight: '24px', margin: '0 0 16px' }}>
        Nous avons bien reçu votre demande de devis
        {service ? <> concernant <strong>{service}</strong></> : null}.
        Notre équipe l'étudie et vous recontactera dans les plus brefs délais,
        généralement sous 24 à 48 heures ouvrées.
      </Text>

      <Text style={{ color: brand.text, fontSize: '15px', lineHeight: '24px', margin: '0 0 28px' }}>
        Pour toute question urgente, vous pouvez nous joindre par téléphone
        au +241 74 95 68 36 ou par WhatsApp.
      </Text>

      <Section style={{ textAlign: 'center', margin: '0 0 8px' }}>
        <Button
          href="https://veilonne.com"
          style={{
            backgroundColor: brand.accent,
            color: '#ffffff',
            fontSize: '15px',
            fontWeight: 700,
            textDecoration: 'none',
            borderRadius: '8px',
            padding: '12px 32px',
          }}
        >
          Découvrir nos services
        </Button>
      </Section>

      <Hr style={{ borderColor: brand.border, margin: '28px 0 16px' }} />
      <Text style={{ color: brand.muted, fontSize: '13px', lineHeight: '20px', margin: 0 }}>
        Cet email est une confirmation automatique de votre demande effectuée
        sur veilonne.com. Si vous n'êtes pas à l'origine de cette demande,
        vous pouvez ignorer ce message.
      </Text>
    </EmailLayout>
  );
}
