import React from 'react';
import ReactDOM from 'react-dom/client';
import { IntlProvider } from 'react-intl';
import { HashRouter } from 'react-router';
import { ConfigProvider } from '../../src/components/ConfigContext';
import { ModelAndProviderProvider } from '../../src/components/ModelAndProviderContext';
import { ThemeProvider } from '../../src/contexts/ThemeContext';
import { FeaturesProvider } from '../../src/contexts/FeaturesContext';
import { applyThemeTokens } from '../../src/theme/theme-tokens';
import { currentLocale, currentMessageLocale, loadMessages } from '../../src/i18n';
import NewOnboarding from './NewOnboarding';

applyThemeTokens();

(async () => {
  const messages = await loadMessages(currentMessageLocale);

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <IntlProvider
        locale={currentLocale}
        defaultLocale="en"
        messages={messages}
        onError={() => {}}
      >
        <ConfigProvider>
          <ThemeProvider>
            <FeaturesProvider>
              <ModelAndProviderProvider>
                <HashRouter>
                  <NewOnboarding />
                </HashRouter>
              </ModelAndProviderProvider>
            </FeaturesProvider>
          </ThemeProvider>
        </ConfigProvider>
      </IntlProvider>
    </React.StrictMode>
  );
})();
