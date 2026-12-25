const {
    CreativeFlowTracker,
    DailyLog,
    NutritionEntry,
} = require('../../SoftWareProductDevelopment/3-SoftwareConstruction/3.1-Program-Classes-Example/NutritionTracker');

describe('Інтеграційні тести CreativeFlow', () => {
    test('DailyLog і NutritionEntry разом рахують калорії за день', () => {
        const log = new DailyLog(1, 1, '2026-05-01');
        log.addNutritionEntry(new NutritionEntry(1, 1, 'Вівсянка', 320, 'breakfast'));
        log.addNutritionEntry(new NutritionEntry(2, 1, 'Вода', undefined, 'lunch')); // калорії не вказані
        log.addNutritionEntry(new NutritionEntry(3, 1, 'Салат', 180, 'dinner'));
        expect(log.getTotalCalories()).toBe(500);

        log.removeNutritionEntry(1);

        expect(log.getTotalCalories()).toBe(180);
    });

    test('generateRecommendations створює поради на основі computeCorrelations', async () => {
        // Замість справжньої бази даних використовуємо mock-об’єкт
        const pool = {
            query: jest.fn().mockResolvedValue({
                rows: [{
                    sleep_corr: '0.72',
                    energy_corr: '0.40',
                    mood_corr: '0.10',
                    stress_corr: '-0.55',
                }],
            }),
        };
        const tracker = new CreativeFlowTracker(pool);

        const recommendations = await tracker.generateRecommendations(7);

        expect(pool.query).toHaveBeenCalledTimes(1);
        expect(pool.query.mock.calls[0][1]).toEqual([7, 30]); // користувач 7, останні 30 днів
        expect(recommendations.map((r) => r.category)).toEqual(['sleep', 'general']);
        expect(recommendations[0].text).toContain('сну');
        expect(recommendations[1].text).toContain('стресу');
    });
});
