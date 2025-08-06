import type {
  AICommentary,
  CulturalNumberMap,
  VoiceAnnouncement,
  VoiceLanguage,
  VoiceSettings,
} from '@/types/tambola';

/**
 * Advanced Multilingual Voice System for Tambola
 * Features cultural adaptations, AI commentary, and accessibility support
 */
export class VoiceSystem {
  private settings: VoiceSettings = {
    enabled: true,
    language: 'te', // Default to Telugu for Telangana
    volume: 0.8,
    rate: 1.0,
    pitch: 1.0,
  };

  private synthesis: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private announcementHistory: VoiceAnnouncement[] = [];
  private subtitleElement: HTMLElement | null = null;

  constructor() {
    this.initializeSpeechSynthesis();
    this.loadSettings();
    this.setupSubtitles();
  }

  /**
   * Initialize Web Speech API
   */
  private async initializeSpeechSynthesis(): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this environment');
      return;
    }

    this.synthesis = window.speechSynthesis;

    // Wait for voices to load
    if (this.synthesis.getVoices().length === 0) {
      await new Promise<void>((resolve) => {
        this.synthesis!.onvoiceschanged = () => {
          this.voices = this.synthesis!.getVoices();
          resolve();
        };
      });
    } else {
      this.voices = this.synthesis.getVoices();
    }
  }

  /**
   * Announce a number with cultural adaptations
   */
  public async announceNumber(number: number, force = false): Promise<void> {
    if (!this.settings.enabled && !force) {
      return;
    }
    if (!this.synthesis) {
      return;
    }

    try {
      const announcement = this.createNumberAnnouncement(number);

      // Create utterance
      const utterance = new SpeechSynthesisUtterance(announcement.text);
      utterance.volume = this.settings.volume;
      utterance.rate = this.settings.rate;
      utterance.pitch = this.settings.pitch;

      // Set voice based on language
      const voice = this.selectVoice(this.settings.language);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = this.getLanguageCode(this.settings.language);
      }

      // Handle events
      utterance.onstart = () => {
        this.showSubtitle(announcement.text);
      };

      utterance.onend = () => {
        this.hideSubtitle();
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        this.hideSubtitle();
      };

      // Stop any current speech and speak
      this.synthesis.cancel();
      this.synthesis.speak(utterance);

      // Record announcement
      this.announcementHistory.push(announcement);

      // Occasionally add AI commentary
      if (Math.random() < 0.1) { // 10% chance
        setTimeout(() => {
          this.addAICommentary(number);
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to announce number:', error);
    }
  }

  /**
   * Create culturally adapted announcement for a number
   */
  private createNumberAnnouncement(number: number): VoiceAnnouncement {
    const culturalMap = this.getCulturalNumberMap();
    const baseText = culturalMap[number] || this.getDefaultNumberText(number);

    let announcementText = '';

    switch (this.settings.language) {
      case 'en':
        announcementText = `Number ${baseText.en || number}`;
        break;
      case 'hi':
        announcementText = `संख्या ${baseText.hi || this.numberToHindi(number)}`;
        break;
      case 'te':
        announcementText = `సంఖ్య ${baseText.te || this.numberToTelugu(number)}`;
        break;
      default:
        announcementText = `Number ${number}`;
    }

    return {
      number,
      text: announcementText,
      language: this.settings.language,
      timestamp: new Date(),
    };
  }

  /**
   * Get cultural number mappings with special phrases
   */
  private getCulturalNumberMap(): CulturalNumberMap {
    return {
      7: {
        en: 'Lucky Seven!',
        hi: 'भाग्यशाली सात!',
        te: 'అదృష్ట ఏడు!',
      },
      9: {
        en: 'Divine Nine',
        hi: 'दिव्य नौ',
        te: 'దివ్య తొమ్మిది',
      },
      11: {
        en: 'Double One',
        hi: 'दोहरा एक',
        te: 'జంట ఒకటి',
      },
      21: {
        en: 'Key to the Door, Twenty-One',
        hi: 'इक्कीस - दरवाजे की चाबी',
        te: 'ఇరవై ఒకటి - తలుపు తాళం చెవి',
      },
      27: {
        en: 'Gateway to Heaven',
        hi: 'स्वर्ग का द्वार',
        te: 'స్వర్గ ద్వారం',
      },
      42: {
        en: 'Answer to Life',
        hi: 'जीवन का उत्तर',
        te: 'జీవిత సమాధానం',
      },
      51: {
        en: 'Tweak of the Thumb',
        hi: 'अंगूठे का इशारा',
        te: 'బొటన వేలు చిటకా',
      },
      63: {
        en: 'Tickle Me',
        hi: 'मुझे गुदगुदाओ',
        te: 'నన్ను చిలిపిగా',
      },
      77: {
        en: 'Sunset Strip, Double Seven',
        hi: 'दोहरा सात - सूर्यास्त',
        te: 'జంట ఏడు - సూర్యాస్తమయం',
      },
      84: {
        en: 'Seven Dozen',
        hi: 'सात दर्जन',
        te: 'ఏడు డజను',
      },
      90: {
        en: 'Top of the Shop, End of the Line!',
        hi: 'दुकान का शीर्ष, अंतिम संख्या!',
        te: 'దుకాణం శిఖరం, చివరి సంఖ్య!',
      },
    };
  }

  /**
   * Get default number text for languages
   */
  private getDefaultNumberText(number: number): { en: string; hi: string; te: string } {
    return {
      en: number.toString(),
      hi: this.numberToHindi(number),
      te: this.numberToTelugu(number),
    };
  }

  /**
   * Convert number to Hindi text
   */
  private numberToHindi(number: number): string {
    const hindiNumbers: { [key: number]: string } = {
      1: 'एक',
      2: 'दो',
      3: 'तीन',
      4: 'चार',
      5: 'पाँच',
      6: 'छह',
      7: 'सात',
      8: 'आठ',
      9: 'नौ',
      10: 'दस',
      11: 'ग्यारह',
      12: 'बारह',
      13: 'तेरह',
      14: 'चौदह',
      15: 'पंद्रह',
      16: 'सोलह',
      17: 'सत्रह',
      18: 'अठारह',
      19: 'उन्नीस',
      20: 'बीस',
      21: 'इक्कीस',
      30: 'तीस',
      40: 'चालीस',
      50: 'पचास',
      60: 'साठ',
      70: 'सत्तर',
      80: 'अस्सी',
      90: 'नब्बे',
    };

    return hindiNumbers[number] || number.toString();
  }

  /**
   * Convert number to Telugu text
   */
  private numberToTelugu(number: number): string {
    const teluguNumbers: { [key: number]: string } = {
      1: 'ఒకటి',
      2: 'రెండు',
      3: 'మూడు',
      4: 'నాలుగు',
      5: 'ఐదు',
      6: 'ఆరు',
      7: 'ఏడు',
      8: 'ఎనిమిది',
      9: 'తొమ్మిది',
      10: 'పది',
      11: 'పదకొండు',
      12: 'పండ్రెండు',
      13: 'పదమూడు',
      14: 'పద్నాలుగు',
      15: 'పదిహేను',
      16: 'పదహారు',
      17: 'పదిహేడు',
      18: 'పదెనిమిది',
      19: 'పందొమ్మిది',
      20: 'ఇరవై',
      21: 'ఇరవై ఒకటి',
      30: 'ముప్పై',
      40: 'నలభై',
      50: 'యాభై',
      60: 'అరవై',
      70: 'డెబ్బై',
      80: 'ఎనభై',
      90: 'తొంభై',
    };

    return teluguNumbers[number] || number.toString();
  }

  /**
   * Add AI-powered commentary
   */
  private async addAICommentary(number: number): Promise<void> {
    if (!this.settings.enabled) {
      return;
    }

    const commentary = this.generateAICommentary(number);
    if (commentary) {
      const utterance = new SpeechSynthesisUtterance(commentary.message);
      utterance.volume = this.settings.volume * 0.8; // Slightly quieter
      utterance.rate = this.settings.rate * 0.9; // Slightly slower
      utterance.pitch = this.settings.pitch * 0.95;

      const voice = this.selectVoice(commentary.language);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = this.getLanguageCode(commentary.language);
      }

      utterance.onstart = () => {
        this.showSubtitle(commentary.message, 'commentary');
      };

      utterance.onend = () => {
        this.hideSubtitle();
      };

      if (this.synthesis && !this.synthesis.speaking) {
        this.synthesis.speak(utterance);
      }
    }
  }

  /**
   * Generate contextual AI commentary
   */
  private generateAICommentary(number: number): AICommentary | null {
    const commentaries: { [key: string]: AICommentary[] } = {
      en: [
        { trigger: 'number_called', message: 'Getting exciting!', language: 'en', priority: 'low' },
        { trigger: 'number_called', message: 'Keep your tickets ready!', language: 'en', priority: 'low' },
        { trigger: 'pattern_detected', message: 'Someone might be close to winning!', language: 'en', priority: 'medium' },
      ],
      hi: [
        { trigger: 'number_called', message: 'रोमांचक हो रहा है!', language: 'hi', priority: 'low' },
        { trigger: 'number_called', message: 'टिकट तैयार रखें!', language: 'hi', priority: 'low' },
      ],
      te: [
        { trigger: 'number_called', message: 'ఉత్సాహంగా ఉంది!', language: 'te', priority: 'low' },
        { trigger: 'number_called', message: 'టిక్కెట్లు సిద్ధంగా ఉంచండి!', language: 'te', priority: 'low' },
      ],
    };

    const langCommentaries = commentaries[this.settings.language] || commentaries.en;
    if (langCommentaries.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * langCommentaries.length);
    return langCommentaries[randomIndex];
  }

  /**
   * Select appropriate voice for language
   */
  private selectVoice(language: VoiceLanguage): SpeechSynthesisVoice | null {
    const languageMap: { [key in VoiceLanguage]: string[] } = {
      en: ['en-US', 'en-GB', 'en-IN', 'en'],
      hi: ['hi-IN', 'hi', 'en-IN'],
      te: ['te-IN', 'te', 'hi-IN', 'en-IN'],
    };

    const preferredLangs = languageMap[language];

    for (const lang of preferredLangs) {
      const voice = this.voices.find(v => v.lang.startsWith(lang));
      if (voice) {
        return voice;
      }
    }

    // Fallback to default voice
    return this.voices.length > 0 ? this.voices[0] : null;
  }

  /**
   * Get language code for speech synthesis
   */
  private getLanguageCode(language: VoiceLanguage): string {
    const codes: { [key in VoiceLanguage]: string } = {
      en: 'en-US',
      hi: 'hi-IN',
      te: 'te-IN',
    };
    return codes[language];
  }

  /**
   * Setup subtitle system
   */
  private setupSubtitles(): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.subtitleElement = document.getElementById('voice-subtitles');
    if (!this.subtitleElement) {
      // Create subtitle element if it doesn't exist
      this.subtitleElement = document.createElement('div');
      this.subtitleElement.id = 'voice-subtitles';
      this.subtitleElement.className = 'fixed bottom-6 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-black/80 text-white rounded-lg shadow-lg opacity-0 pointer-events-none transition-opacity duration-300';
      this.subtitleElement.setAttribute('role', 'status');
      this.subtitleElement.setAttribute('aria-live', 'polite');
      document.body.appendChild(this.subtitleElement);
    }
  }

  /**
   * Show subtitle text
   */
  private showSubtitle(text: string, type: 'announcement' | 'commentary' = 'announcement'): void {
    if (!this.subtitleElement) {
      return;
    }

    const textElement = this.subtitleElement.querySelector('#subtitle-text') || this.subtitleElement;
    textElement.textContent = text;

    // Add visual distinction for commentary
    if (type === 'commentary') {
      this.subtitleElement.className = this.subtitleElement.className.replace('bg-black/80', 'bg-purple-600/80');
    } else {
      this.subtitleElement.className = this.subtitleElement.className.replace('bg-purple-600/80', 'bg-black/80');
    }

    this.subtitleElement.style.opacity = '1';
  }

  /**
   * Hide subtitle text
   */
  private hideSubtitle(): void {
    if (!this.subtitleElement) {
      return;
    }
    this.subtitleElement.style.opacity = '0';
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): void {
    try {
      const savedSettings = localStorage.getItem('tambola-settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        this.settings = {
          enabled: parsed.voiceEnabled !== false,
          language: parsed.voiceLanguage || 'te',
          volume: (parsed.voiceVolume || 80) / 100,
          rate: parsed.voiceRate || 1.0,
          pitch: parsed.voicePitch || 1.0,
        };
      }
    } catch (error) {
      console.warn('Failed to load voice settings:', error);
    }
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    try {
      const currentSettings = JSON.parse(localStorage.getItem('tambola-settings') || '{}');
      const updatedSettings = {
        ...currentSettings,
        voiceEnabled: this.settings.enabled,
        voiceLanguage: this.settings.language,
        voiceVolume: Math.round(this.settings.volume * 100),
        voiceRate: this.settings.rate,
        voicePitch: this.settings.pitch,
      };
      localStorage.setItem('tambola-settings', JSON.stringify(updatedSettings));
    } catch (error) {
      console.warn('Failed to save voice settings:', error);
    }
  }

  // Public API methods

  /**
   * Set voice enabled state
   */
  public setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
    this.saveSettings();
  }

  /**
   * Set voice language
   */
  public setLanguage(language: VoiceLanguage): void {
    this.settings.language = language;
    this.saveSettings();
  }

  /**
   * Set voice volume (0-1)
   */
  public setVolume(volume: number): void {
    this.settings.volume = Math.max(0, Math.min(1, volume));
    this.saveSettings();
  }

  /**
   * Set speech rate
   */
  public setRate(rate: number): void {
    this.settings.rate = Math.max(0.1, Math.min(2, rate));
    this.saveSettings();
  }

  /**
   * Set speech pitch
   */
  public setPitch(pitch: number): void {
    this.settings.pitch = Math.max(0, Math.min(2, pitch));
    this.saveSettings();
  }

  /**
   * Get current settings
   */
  public getSettings(): VoiceSettings {
    return { ...this.settings };
  }

  /**
   * Get available voices
   */
  public getAvailableVoices(): SpeechSynthesisVoice[] {
    return [...this.voices];
  }

  /**
   * Get announcement history
   */
  public getAnnouncementHistory(): VoiceAnnouncement[] {
    return [...this.announcementHistory];
  }

  /**
   * Clear announcement history
   */
  public clearHistory(): void {
    this.announcementHistory = [];
  }

  /**
   * Test voice with sample announcement
   */
  public async testVoice(): Promise<void> {
    await this.announceNumber(42, true);
  }

  /**
   * Stop current speech
   */
  public stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
    this.hideSubtitle();
  }

  /**
   * Check if currently speaking
   */
  public isSpeaking(): boolean {
    return this.synthesis ? this.synthesis.speaking : false;
  }
}
