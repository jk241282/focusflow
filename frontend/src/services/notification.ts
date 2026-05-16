export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) return false;

  if (Notification.permission === 'granted') return true;

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const sendNotification = (title: string, options?: NotificationOptions) => {
  if (!('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/tomato.svg',
      badge: '/tomato.svg',
      ...options,
    });
  }
};

export const sendPomodoroNotification = (type: 'focus-complete' | 'break-complete') => {
  if (type === 'focus-complete') {
    sendNotification('番茄钟完成!', {
      body: '太棒了！休息一下吧~',
      tag: 'pomodoro',
    });
  } else {
    sendNotification('休息结束!', {
      body: '准备好开始下一个番茄了吗？',
      tag: 'pomodoro',
    });
  }
};
