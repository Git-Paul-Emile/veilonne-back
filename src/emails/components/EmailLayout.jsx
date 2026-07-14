import React from 'react';
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Img,
  Text,
  Hr,
  Link,
} from '@react-email/components';

/**
 * Charte graphique Veilonne (reprise du front) :
 * - Accent  : #FF4E24  (hsl 14 100% 57%)
 * - Noir    : #121212
 * - Fond    : #F5F5F4
 *
 * Le logo est embarqué en pièce jointe inline (cid:veilonne-logo) :
 * contrairement à une URL externe, il s'affiche même si le client
 * mail bloque les images distantes (comportement par défaut
 * d'Outlook et de beaucoup de messageries).
 */
export const brand = {
  accent: '#FF4E24',
  dark: '#121212',
  text: '#3f3f3f',
  muted: '#8a8a8a',
  bg: '#F5F5F4',
  card: '#FFFFFF',
  border: '#e7e5e4',
};

export default function EmailLayout({ preview, logoSrc = 'cid:veilonne-logo', children }) {
  const year = new Date().getFullYear();

  return (
    <Html lang="fr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: brand.bg, margin: 0, padding: 0, fontFamily: "Arial, 'Helvetica Neue', Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 16px' }}>

          {/* En-tête : logo sur fond blanc */}
          <Section style={{ backgroundColor: '#FFFFFF', borderRadius: '12px 12px 0 0', padding: '28px 40px', textAlign: 'center' }}>
            <Img
              src={logoSrc}
              alt="Veilonne Group"
              width="150"
              height="130"
              style={{ display: 'inline-block', width: '150px', height: '130px' }}
            />
          </Section>

          {/* Liseré accent */}
          <Section style={{ backgroundColor: brand.accent, height: '4px', lineHeight: '4px', fontSize: '4px' }}>
            &nbsp;
          </Section>

          {/* Corps */}
          <Section style={{ backgroundColor: brand.card, borderRadius: '0 0 12px 12px', padding: '36px 40px' }}>
            {children}
          </Section>

          {/* Pied de page */}
          <Section style={{ textAlign: 'center', padding: '24px 16px 0' }}>
            <Text style={{ color: brand.muted, fontSize: '12px', lineHeight: '18px', margin: 0 }}>
              Veilonne Group - La parisienne, Avenue de Cointet, Libreville, Gabon
            </Text>
            <Text style={{ color: brand.muted, fontSize: '12px', lineHeight: '18px', margin: '4px 0 0' }}>
              <Link href="https://veilonne.com" style={{ color: brand.accent, textDecoration: 'none' }}>
                veilonne.com
              </Link>
              {' · '}
              <Link href="mailto:sales@veilonne.com" style={{ color: brand.accent, textDecoration: 'none' }}>
                sales@veilonne.com
              </Link>
              {' · '}+241 74 95 68 36
            </Text>
            <Hr style={{ borderColor: brand.border, margin: '16px 40px' }} />
            <Text style={{ color: brand.muted, fontSize: '11px', margin: 0 }}>
              © {year} Veilonne Group. Tous droits réservés.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
