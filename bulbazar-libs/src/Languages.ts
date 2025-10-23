export enum LanguageCode {
    EN = 'EN',
    ES = "ES", // Spanish (Spain)
    // MX = "MX", // Spanish (Mexico/LatAm)
    FR = "FR", // French (France)
    CA = "CA", // French/English (Canada)
    DE = "DE", // German (Germany)
    IT = "IT", // Italian
    PT = "PT", // Portuguese (Portugal)
    // BR = "BR", // Portuguese (Brazil)
    NL = "NL", // Dutch
    SE = "SE", // Swedish
    NO = "NO", // Norwegian
    DK = "DK", // Danish
    FI = "FI", // Finnish
    RU = "RU", // Russian
    PL = "PL", // Polish
    TR = "TR", // Turkish
    AR = "AR", // Arabic (generic, could map to Saudi Arabia / Egypt)
    CN = "CN", // Simplified Chinese (Mandarin, Mainland China)
    // TW = "TW", // Traditional Chinese (Taiwan)
    // HK = "HK", // Traditional Chinese (Hong Kong)
    JP = "JP", // Japanese
    KR = "KR", // Korean
    IN = "IN", // Hindi / Indian English
    TH = "TH", // Thai
    VN = "VN", // Vietnamese
    ID = "ID", // Indonesian
    IL = "IL", // Hebrew
    GR = "GR", // Greek
    CZ = "CZ", // Czech
    SK = "SK", // Slovak
    HU = "HU", // Hungarian
    RO = 'RO'
}

export const LanguagesByCode: Record<LanguageCode, Language> = {
    [LanguageCode.EN]: { code: LanguageCode.EN, name: 'English', englishName: 'English' },
    [LanguageCode.ES]: { code: LanguageCode.ES, name: 'Español (España)', englishName: 'Spanish (Spain)' },
    // [LanguageCode.MX]: { code: LanguageCode.MX, name: 'Español (Latinoamérica)', englishName: 'Spanish (Mexico/LatAm)' },
    [LanguageCode.FR]: { code: LanguageCode.FR, name: 'Français', englishName: 'French (France)' },
    [LanguageCode.CA]: { code: LanguageCode.CA, name: 'Français (Canada)', englishName: 'French (Canada)' },
    [LanguageCode.DE]: { code: LanguageCode.DE, name: 'Deutsch', englishName: 'German' },
    [LanguageCode.IT]: { code: LanguageCode.IT, name: 'Italiano', englishName: 'Italian' },
    [LanguageCode.PT]: { code: LanguageCode.PT, name: 'Português (Portugal)', englishName: 'Portuguese (Portugal)' },
    // [LanguageCode.BR]: { code: LanguageCode.BR, name: 'Português (Brasil)', englishName: 'Portuguese (Brazil)' },
    [LanguageCode.NL]: { code: LanguageCode.NL, name: 'Nederlands', englishName: 'Dutch' },
    [LanguageCode.SE]: { code: LanguageCode.SE, name: 'Svenska', englishName: 'Swedish' },
    [LanguageCode.NO]: { code: LanguageCode.NO, name: 'Norsk', englishName: 'Norwegian' },
    [LanguageCode.DK]: { code: LanguageCode.DK, name: 'Dansk', englishName: 'Danish' },
    [LanguageCode.FI]: { code: LanguageCode.FI, name: 'Suomi', englishName: 'Finnish' },
    [LanguageCode.RU]: { code: LanguageCode.RU, name: 'Русский', englishName: 'Russian' },
    [LanguageCode.PL]: { code: LanguageCode.PL, name: 'Polski', englishName: 'Polish' },
    [LanguageCode.TR]: { code: LanguageCode.TR, name: 'Türkçe', englishName: 'Turkish' },
    [LanguageCode.AR]: { code: LanguageCode.AR, name: 'العربية', englishName: 'Arabic' },
    [LanguageCode.CN]: { code: LanguageCode.CN, name: '简体中文', englishName: 'Chinese' },
    // [LanguageCode.TW]: { code: LanguageCode.TW, name: '繁體中文 (台灣)', englishName: 'Chinese (Traditional, Taiwan)' },
    // [LanguageCode.HK]: { code: LanguageCode.HK, name: '繁體中文 (香港)', englishName: 'Chinese (Traditional, Hong Kong)' },
    [LanguageCode.JP]: { code: LanguageCode.JP, name: '日本語', englishName: 'Japanese' },
    [LanguageCode.KR]: { code: LanguageCode.KR, name: '한국어', englishName: 'Korean' },
    [LanguageCode.IN]: { code: LanguageCode.IN, name: 'हिन्दी', englishName: 'Hindi' },
    [LanguageCode.TH]: { code: LanguageCode.TH, name: 'ไทย', englishName: 'Thai' },
    [LanguageCode.VN]: { code: LanguageCode.VN, name: 'Tiếng Việt', englishName: 'Vietnamese' },
    [LanguageCode.ID]: { code: LanguageCode.ID, name: 'Bahasa Indonesia', englishName: 'Indonesian' },
    [LanguageCode.IL]: { code: LanguageCode.IL, name: 'עברית', englishName: 'Hebrew' },
    [LanguageCode.GR]: { code: LanguageCode.GR, name: 'Ελληνικά', englishName: 'Greek' },
    [LanguageCode.CZ]: { code: LanguageCode.CZ, name: 'Čeština', englishName: 'Czech' },
    [LanguageCode.SK]: { code: LanguageCode.SK, name: 'Slovenčina', englishName: 'Slovak' },
    [LanguageCode.HU]: { code: LanguageCode.HU, name: 'Magyar', englishName: 'Hungarian' },
    [LanguageCode.RO]: { code: LanguageCode.RO, name: 'Română', englishName: 'Romanian' }
};


export interface Language {
    code: LanguageCode;
    name: string;
    englishName: string;
}