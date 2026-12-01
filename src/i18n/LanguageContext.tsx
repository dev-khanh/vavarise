import React, { createContext, useCallback, useContext, useEffect } from 'react';
import { LanguageCode } from '../types/app';
import { translateText } from './translations';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'vi-VN',
  setLanguage: () => {},
  t: (text) => text,
});

export const useLanguage = () => useContext(LanguageContext);

const TRANSLATABLE_ATTRS = ['placeholder', 'aria-label', 'title'] as const;

const originalTextMap = new WeakMap<Text, string>();
const lastWrittenMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Partial<Record<string, string>>>();
const lastWrittenAttrMap = new WeakMap<Element, Partial<Record<string, string>>>();

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
    return true;
  }
  return Boolean(el.closest('[data-no-translate="true"]'));
}

function applyTextNode(node: Text, lang: LanguageCode) {
  const parent = node.parentElement;
  if (shouldSkipElement(parent)) return;

  const curr = node.nodeValue ?? '';
  if (!curr.trim()) return;

  const lastWritten = lastWrittenMap.get(node);
  if (lastWritten === undefined || curr !== lastWritten) {
    originalTextMap.set(node, curr);
  }

  const source = originalTextMap.get(node) ?? curr;
  const target = lang === 'vi-VN' ? source : translateText(source, lang);

  if (target !== curr) {
    lastWrittenMap.set(node, target);
    node.nodeValue = target;
  } else {
    lastWrittenMap.set(node, curr);
  }
}

function applyElementAttrs(el: Element, lang: LanguageCode) {
  if (el.closest('[data-no-translate="true"]')) return;

  let orig = originalAttrMap.get(el);
  if (!orig) {
    orig = {};
    originalAttrMap.set(el, orig);
  }
  let last = lastWrittenAttrMap.get(el);
  if (!last) {
    last = {};
    lastWrittenAttrMap.set(el, last);
  }

  for (const attr of TRANSLATABLE_ATTRS) {
    const curr = el.getAttribute(attr);
    if (!curr) continue;

    if (last[attr] === undefined || curr !== last[attr]) {
      orig[attr] = curr;
    }

    const source = orig[attr] ?? curr;
    const target = lang === 'vi-VN' ? source : translateText(source, lang);
    if (target !== curr) {
      last[attr] = target;
      el.setAttribute(attr, target);
    } else {
      last[attr] = curr;
    }
  }
}

function walkSubtree(root: Node, lang: LanguageCode) {
  if (root.nodeType === Node.TEXT_NODE) {
    applyTextNode(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;

  const el = root as Element;
  applyElementAttrs(el, lang);
  if (shouldSkipElement(el)) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let cur: Node | null = walker.currentNode;
  while (cur) {
    if (cur.nodeType === Node.TEXT_NODE) {
      applyTextNode(cur as Text, lang);
    } else if (cur.nodeType === Node.ELEMENT_NODE) {
      applyElementAttrs(cur as Element, lang);
    }
    cur = walker.nextNode();
  }
}

export const LanguageProvider: React.FC<{
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  rootRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}> = ({ language, onChangeLanguage, rootRef, children }) => {
  const t = useCallback(
    (text: string) => translateText(text, language),
    [language]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    const rootEl = rootRef.current;
    if (!rootEl) return;

    let applying = false;
    const runWalk = (node: Node) => {
      if (applying) return;
      applying = true;
      try {
        walkSubtree(node, language);
      } finally {
        applying = false;
      }
    };

    runWalk(rootEl);

    const observer = new MutationObserver((mutations) => {
      if (applying) return;
      applying = true;
      try {
        for (const m of mutations) {
          if (m.type === 'characterData') {
            applyTextNode(m.target as Text, language);
          } else if (m.type === 'attributes') {
            applyElementAttrs(m.target as Element, language);
          } else if (m.type === 'childList') {
            m.addedNodes.forEach((n) => walkSubtree(n, language));
          }
        }
      } finally {
        applying = false;
      }
    });

    observer.observe(rootEl, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TRANSLATABLE_ATTRS],
    });

    return () => {
      observer.disconnect();
    };
  }, [language, rootRef]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage: onChangeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
