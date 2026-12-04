// Vault crittografico locale per Audit Trail
// Web Crypto API (AES-256-GCM) - Zero dipendenze esterne

export class LocalAuditVault {
  private static readonly KEY_NAME = 'athos_vault_key';
  private static readonly DATA_KEY = 'athos_history_encrypted';

  static async getKey(): Promise<CryptoKey> {
    let keyMaterial = localStorage.getItem(this.KEY_NAME);
    
    if (!keyMaterial) {
      const key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
      const exported = await crypto.subtle.exportKey('jwk', key);
      keyMaterial = JSON.stringify(exported);
      localStorage.setItem(this.KEY_NAME, keyMaterial);
    }
    
    return crypto.subtle.importKey(
      'jwk',
      JSON.parse(keyMaterial),
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }

  static async save(data: any[]): Promise<void> {
    try {
      const key = await this.getKey();
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const jsonStr = JSON.stringify(data);
      const encoded = new TextEncoder().encode(jsonStr);
      
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoded
      );
      
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      
      const base64 = btoa(String.fromCharCode(...combined));
      localStorage.setItem(this.DATA_KEY, base64);
      
      console.log('[Vault] Saved', data.length, 'entries');
    } catch (err) {
      console.error('[Vault] Save error:', err);
      throw err;
    }
  }

  static async load(): Promise<any[]> {
    try {
      const raw = localStorage.getItem(this.DATA_KEY);
      if (!raw) return [];
      
      const key = await this.getKey();
      const binary = atob(raw);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      
      const iv = bytes.slice(0, 12);
      const ciphertext = bytes.slice(12);
      
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        ciphertext
      );
      
      const jsonStr = new TextDecoder().decode(decrypted);
      const parsed = JSON.parse(jsonStr);
      
      console.log('[Vault] Loaded', Array.isArray(parsed) ? parsed.length : 0, 'entries');
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error('[Vault] Load error:', err);
      // Se decrittazione fallisce, pulisci e ritorna vuoto
      localStorage.removeItem(this.DATA_KEY);
      return [];
    }
  }

  static async clear(): Promise<void> {
    localStorage.removeItem(this.DATA_KEY);
    localStorage.removeItem(this.KEY_NAME);
    console.log('[Vault] Cleared');
  }
}
