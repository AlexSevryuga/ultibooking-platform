import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Регистрация service worker для PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
        
        // Проверка обновлений
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Новое обновление доступно
              console.log('New content is available; please refresh.');
              
              // Показываем уведомление об обновлении
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('UltiBooking - Обновление доступно', {
                  body: 'Новая версия приложения готова. Обновите страницу.',
                  icon: '/logo192.png',
                  badge: '/logo192.png',
                  tag: 'app-update',
                  requireInteraction: true,
                  actions: [
                    {
                      action: 'update',
                      title: 'Обновить'
                    },
                    {
                      action: 'dismiss',
                      title: 'Позже'
                    }
                  ]
                });
              }
            }
          });
        });
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Запрос разрешения на уведомления при первом посещении
if ('Notification' in window && Notification.permission === 'default') {
  // Показываем приветственное сообщение
  setTimeout(() => {
    if (window.confirm('Хотите получать уведомления о лучших предложениях?')) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('Разрешение на уведомления получено');
          // Показываем приветственное уведомление
          new Notification('UltiBooking', {
            body: 'Уведомления включены! Мы будем сообщать о лучших предложениях.',
            icon: '/logo192.png',
            badge: '/logo192.png'
          });
        }
      });
    }
  }, 5000); // Задержка 5 секунд
}
