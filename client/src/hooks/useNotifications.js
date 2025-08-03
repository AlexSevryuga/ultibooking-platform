import { useState, useEffect, useCallback } from 'react';
import { notificationsAPI } from '../services/api';

export const useNotifications = () => {
  const [permission, setPermission] = useState('default');
  const [subscription, setSubscription] = useState(null);
  const [isSupported, setIsSupported] = useState(false);

  // Проверяем поддержку уведомлений
  useEffect(() => {
    const checkSupport = () => {
      const supported = 'Notification' in window && 'serviceWorker' in navigator;
      setIsSupported(supported);
      
      if (supported) {
        setPermission(Notification.permission);
      }
    };

    checkSupport();
  }, []);

  // Запрос разрешения на уведомления
  const requestPermission = useCallback(async () => {
    if (!isSupported) {
      throw new Error('Уведомления не поддерживаются в этом браузере');
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (error) {
      console.error('Ошибка при запросе разрешения:', error);
      throw error;
    }
  }, [isSupported]);

  // Подписка на push-уведомления
  const subscribeToPush = useCallback(async () => {
    if (!isSupported || permission !== 'granted') {
      throw new Error('Разрешение на уведомления не получено');
    }

    try {
      // Регистрируем service worker
      const registration = await navigator.serviceWorker.register('/sw.js');
      
      // Получаем подписку
      const existingSubscription = await registration.pushManager.getSubscription();
      
      if (existingSubscription) {
        setSubscription(existingSubscription);
        return existingSubscription;
      }

      // Создаем новую подписку
      const newSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.REACT_APP_VAPID_PUBLIC_KEY,
      });

      // Отправляем подписку на сервер
      await notificationsAPI.subscribe(newSubscription);
      
      setSubscription(newSubscription);
      return newSubscription;
    } catch (error) {
      console.error('Ошибка при подписке на push-уведомления:', error);
      throw error;
    }
  }, [isSupported, permission]);

  // Отписка от push-уведомлений
  const unsubscribeFromPush = useCallback(async () => {
    if (subscription) {
      try {
        await subscription.unsubscribe();
        await notificationsAPI.unsubscribe();
        setSubscription(null);
      } catch (error) {
        console.error('Ошибка при отписке от push-уведомлений:', error);
        throw error;
      }
    }
  }, [subscription]);

  // Отправка локального уведомления
  const showLocalNotification = useCallback((title, options = {}) => {
    if (!isSupported || permission !== 'granted') {
      return null;
    }

    const defaultOptions = {
      icon: '/logo192.png',
      badge: '/logo192.png',
      vibrate: [200, 100, 200],
      requireInteraction: false,
      ...options,
    };

    return new Notification(title, defaultOptions);
  }, [isSupported, permission]);

  // Уведомление о снижении цены
  const showPriceAlert = useCallback((propertyName, oldPrice, newPrice, savings) => {
    return showLocalNotification(
      `💰 Цена снижена на ₽${savings.toLocaleString()}!`,
      {
        body: `${propertyName}\nБыло: ₽${oldPrice.toLocaleString()} → Стало: ₽${newPrice.toLocaleString()}`,
        tag: 'price-alert',
        requireInteraction: true,
        actions: [
          {
            action: 'book',
            title: '🏨 Забронировать'
          },
          {
            action: 'view',
            title: '👁️ Посмотреть'
          }
        ],
        data: {
          type: 'price-alert',
          savings,
          oldPrice,
          newPrice,
          propertyName
        }
      }
    );
  }, [showLocalNotification]);

  // Уведомление о достижении
  const showAchievement = useCallback((achievement) => {
    return showLocalNotification(
      `🏆 Новое достижение: ${achievement.title}!`,
      {
        body: `Вы получили +${achievement.reward} XP за "${achievement.description}"`,
        tag: 'achievement',
        requireInteraction: true,
        actions: [
          {
            action: 'view-achievements',
            title: '🎯 Мои достижения'
          },
          {
            action: 'share',
            title: '📤 Поделиться'
          }
        ],
        data: {
          type: 'achievement',
          achievement
        }
      }
    );
  }, [showLocalNotification]);

  // Уведомление о бронировании
  const showBookingNotification = useCallback((booking) => {
    return showLocalNotification(
      '✅ Бронирование подтверждено!',
      {
        body: `${booking.propertyName}\nДата: ${new Date(booking.checkIn).toLocaleDateString('ru-RU')} - ${new Date(booking.checkOut).toLocaleDateString('ru-RU')}`,
        tag: 'booking-confirmation',
        requireInteraction: true,
        actions: [
          {
            action: 'view-booking',
            title: '📋 Детали'
          },
          {
            action: 'download-receipt',
            title: '📄 Квитанция'
          }
        ],
        data: {
          type: 'booking-confirmation',
          booking
        }
      }
    );
  }, [showLocalNotification]);

  // Уведомление о специальном предложении
  const showSpecialOffer = useCallback((offer) => {
    return showLocalNotification(
      '🎉 Специальное предложение!',
      {
        body: `${offer.title}\n${offer.description}\nСкидка: ${offer.discount}%`,
        tag: 'special-offer',
        requireInteraction: true,
        actions: [
          {
            action: 'view-offer',
            title: '👁️ Посмотреть'
          },
          {
            action: 'book-now',
            title: '🏨 Забронировать'
          }
        ],
        data: {
          type: 'special-offer',
          offer
        }
      }
    );
  }, [showLocalNotification]);

  // Уведомление о напоминании
  const showReminder = useCallback((reminder) => {
    return showLocalNotification(
      '⏰ Напоминание о поездке',
      {
        body: `${reminder.title}\n${reminder.message}`,
        tag: 'trip-reminder',
        requireInteraction: true,
        actions: [
          {
            action: 'view-trip',
            title: '👁️ Детали поездки'
          },
          {
            action: 'dismiss',
            title: '❌ Отложить'
          }
        ],
        data: {
          type: 'trip-reminder',
          reminder
        }
      }
    );
  }, [showLocalNotification]);

  // Обработка кликов по уведомлениям
  useEffect(() => {
    const handleNotificationClick = (event) => {
      const { action, data } = event.notification;
      
      // Закрываем уведомление
      event.notification.close();

      // Обрабатываем действия
      switch (action) {
        case 'book':
        case 'book-now':
          window.open(`/search?q=${data.propertyName || data.offer?.propertyName}`, '_blank');
          break;
        case 'view':
        case 'view-offer':
          window.open(`/search?q=${data.propertyName || data.offer?.propertyName}`, '_blank');
          break;
        case 'view-achievements':
          window.open('/profile?tab=achievements', '_blank');
          break;
        case 'view-booking':
          window.open(`/profile?tab=bookings&id=${data.booking?.id}`, '_blank');
          break;
        case 'view-trip':
          window.open(`/profile?tab=bookings&id=${data.reminder?.bookingId}`, '_blank');
          break;
        case 'download-receipt':
          window.open(`/bookings/${data.booking?.id}/receipt`, '_blank');
          break;
        case 'share':
          if (navigator.share) {
            navigator.share({
              title: 'Мое достижение в UltiBooking!',
              text: `Я получил достижение "${data.achievement?.title}"!`,
              url: window.location.origin
            });
          }
          break;
        default:
          // Открываем главную страницу
          window.focus();
          break;
      }
    };

    // Добавляем обработчик
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'NOTIFICATION_CLICK') {
          handleNotificationClick(event.data);
        }
      });
    }

    return () => {
      // Удаляем обработчик при размонтировании
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleNotificationClick);
      }
    };
  }, []);

  return {
    // Состояние
    permission,
    subscription,
    isSupported,
    
    // Методы
    requestPermission,
    subscribeToPush,
    unsubscribeFromPush,
    showLocalNotification,
    showPriceAlert,
    showAchievement,
    showBookingNotification,
    showSpecialOffer,
    showReminder,
  };
}; 