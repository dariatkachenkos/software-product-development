const {
    CreativeFlowTracker,
    DailyLog,
    NutritionEntry,
} = require('../../SoftWareProductDevelopment/3-SoftwareConstruction/3.1-Program-Classes-Example/NutritionTracker');

describe('Модульні тести CreativeFlow', () => {
    test('NutritionEntry.isValid перевіряє довжину назви без зайвих пробілів', () => {
        const spaces = new NutritionEntry(1, 1, '     ', 100, 'snack');
        const oneLetter = new NutritionEntry(2, 1, '  Я  ', 100, 'snack');
        const twoLetters = new NutritionEntry(3, 1, '  Їж  ', 100, 'snack');

        expect(spaces.isValid()).toBe(false);
        expect(oneLetter.isValid()).toBe(false);
        expect(twoLetters.isValid()).toBe(true); // рівно 2 символи – найменша дозволена довжина
    });

    test('DailyLog.removeNutritionEntry не змінює список, якщо запису з таким id немає', () => {
        const log = new DailyLog(1, 1, '2026-05-01');
        const entry = new NutritionEntry(1, 1, 'Вівсянка', 320, 'breakfast');
        log.addNutritionEntry(entry);

        log.removeNutritionEntry(999);

        expect(log.entries).toEqual([entry]);
    });

    test('CreativeFlowTracker.computeCorrelations відкидає слабкі зв’язки', async () => {
        const pool = {
            query: jest.fn().mockResolvedValue({
                rows: [{
                    sleep_corr: '0.30', // межа: враховується
                    energy_corr: '0.29', // слабкий зв’язок
                    mood_corr: null, // немає даних
                    stress_corr: '-0.45', // сильний від’ємний зв’язок
                }],
            }),
        };
        const tracker = new CreativeFlowTracker(pool);

        const insights = await tracker.computeCorrelations(1);

        expect(insights.map((i) => i.insightType)).toEqual(['sleep', 'stress']);
        expect(insights[0].description).toContain('позитивно');
        expect(insights[1].description).toContain('негативно');
    });
});
