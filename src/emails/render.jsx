import React from 'react';
import { render } from '@react-email/render';
import QuoteEmail from './QuoteEmail.jsx';
import QuoteConfirmation from './QuoteConfirmation.jsx';

/**
 * Rend les templates React Email en HTML + version texte brut.
 *
 * Pourquoi une version texte ? Deux raisons :
 * 1. Certains clients mail n'affichent que le texte.
 * 2. Un email multipart (HTML + texte) est mieux noté par les
 *    filtres anti-spam qu'un email HTML seul.
 */
export async function renderQuoteEmail(data) {
  const element = <QuoteEmail {...data} />;
  return {
    html: await render(element),
    text: await render(element, { plainText: true }),
  };
}

export async function renderQuoteConfirmation(data) {
  const element = <QuoteConfirmation {...data} />;
  return {
    html: await render(element),
    text: await render(element, { plainText: true }),
  };
}
