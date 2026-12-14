const STORAGE_KEY = 'courier_speedrun_records_v1';

export class RecordManager {
  // Загружаем все рекорды из памяти браузера
  static loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  // Получаем Топ-3 лучших попытки для конкретного уровня (levelNumber: 1, 2, 3...)
  static getLevelRecords(levelNumber) {
    const all = this.loadAll();
    return all[levelNumber] || [];
  }

  // Получаем самый лучший результат (1-е место) для стартового экрана
  static getBestRecord(levelNumber) {
    const list = this.getLevelRecords(levelNumber);
    return list.length > 0 ? list[0] : null;
  }

  // Добавляем новый финиш в таблицу, сортируем по времени и оставляем Топ-3
  // Возвращает { records, isNewBest }
  static saveRun(levelNumber, elapsedTime, score) {
    const all = this.loadAll();
    const list = all[levelNumber] || [];

    // Округляем время до сотых секунды
    const cleanTime = Number(elapsedTime.toFixed(2));
    const prevBestTime = list.length > 0 ? list[0].time : Infinity;
    const isNewBest = prevBestTime > cleanTime;

    list.push({
      time: cleanTime,
      score: Math.round(score)
    });

    // Сортируем от самого быстрого времени к более медленному
    list.sort((a, b) => a.time - b.time);

    // Оставляем только 3 лучших результата
    const top3 = list.slice(0, 3);
    all[levelNumber] = top3;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch (e) {
      console.warn('Не удалось сохранить рекорд в localStorage');
    }

    return {
      records: top3,
      isNewBest
    };
  }
}
