/**
 * GDPR Compliance Tools
 * Enterprise GDPR compliance management
 */

interface DataSubject {
  id: string;
  userId: string;
  tenantId: string;
  dataCategories: string[];
  processingPurposes: string[];
  legalBasis: 'consent' | 'contract' | 'legal_obligation' | 'vital_interests' | 'public_task' | 'legitimate_interests';
  consentDate?: Date;
  consentExpiry?: Date;
  dataRetentionPeriod: number; // in days
  dataDeletionDate?: Date;
  dataTransferOutsideEU: boolean;
  thirdPartySharing: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface DataProcessingRecord {
  id: string;
  tenantId: string;
  processName: string;
  description: string;
  dataCategories: string[];
  dataSubjects: string[];
  purposes: string[];
  legalBasis: string;
  dataTransfer: {
    outsideEU: boolean;
    countries: string[];
    safeguards: string[];
  };
  securityMeasures: string[];
  retentionPeriod: number;
  dpoContact?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ConsentRecord {
  id: string;
  userId: string;
  tenantId: string;
  consentType: 'marketing' | 'analytics' | 'personalization' | 'third_party';
  granted: boolean;
  grantedAt?: Date;
  revokedAt?: Date;
  ipAddress?: string;
  userAgent?: string;
  documentVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

class GDPRManager {
  private dataSubjects: Map<string, DataSubject> = new Map();
  private processingRecords: Map<string, DataProcessingRecord> = new Map();
  private consentRecords: Map<string, ConsentRecord> = new Map();

  /**
   * Register data subject
   */
  registerDataSubject(subject: Omit<DataSubject, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newSubject: DataSubject = {
      ...subject,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.dataSubjects.set(id, newSubject);
    return id;
  }

  /**
   * Get data subject
   */
  getDataSubject(userId: string, tenantId: string): DataSubject | null {
    for (const subject of this.dataSubjects.values()) {
      if (subject.userId === userId && subject.tenantId === tenantId) {
        return subject;
      }
    }
    return null;
  }

  /**
   * Update data subject
   */
  updateDataSubject(id: string, updates: Partial<Omit<DataSubject, 'id' | 'createdAt'>>): boolean {
    const subject = this.dataSubjects.get(id);
    if (!subject) return false;

    const updatedSubject = {
      ...subject,
      ...updates,
      updatedAt: new Date()
    };

    this.dataSubjects.set(id, updatedSubject);
    return true;
  }

  /**
   * Delete data subject (right to erasure)
   */
  async deleteDataSubject(userId: string, tenantId: string): Promise<boolean> {
    const subject = this.getDataSubject(userId, tenantId);
    if (!subject) return false;

    // This would typically trigger deletion of all user data
    // For now, just remove the record
    for (const [id, s] of this.dataSubjects) {
      if (s.userId === userId && s.tenantId === tenantId) {
        this.dataSubjects.delete(id);
      }
    }

    return true;
  }

  /**
   * Export user data (right to data portability)
   */
  exportUserData(userId: string, tenantId: string): any {
    const subject = this.getDataSubject(userId, tenantId);
    if (!subject) return null;

    // This would typically gather all user data
    // For now, return the subject record
    return {
      subject,
      consentRecords: this.getConsentRecords(userId, tenantId),
      exportDate: new Date()
    };
  }

  /**
   * Create processing record
   */
  createProcessingRecord(record: Omit<DataProcessingRecord, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newRecord: DataProcessingRecord = {
      ...record,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.processingRecords.set(id, newRecord);
    return id;
  }

  /**
   * Get processing records
   */
  getProcessingRecords(tenantId: string): DataProcessingRecord[] {
    return Array.from(this.processingRecords.values()).filter(
      record => record.tenantId === tenantId
    );
  }

  /**
   * Update processing record
   */
  updateProcessingRecord(id: string, updates: Partial<Omit<DataProcessingRecord, 'id' | 'createdAt'>>): boolean {
    const record = this.processingRecords.get(id);
    if (!record) return false;

    const updatedRecord = {
      ...record,
      ...updates,
      updatedAt: new Date()
    };

    this.processingRecords.set(id, updatedRecord);
    return true;
  }

  /**
   * Delete processing record
   */
  deleteProcessingRecord(id: string): boolean {
    return this.processingRecords.delete(id);
  }

  /**
   * Record consent
   */
  recordConsent(consent: Omit<ConsentRecord, 'id' | 'createdAt' | 'updatedAt'>): string {
    const id = this.generateId();
    
    const newConsent: ConsentRecord = {
      ...consent,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.consentRecords.set(id, newConsent);
    return id;
  }

  /**
   * Get consent records
   */
  getConsentRecords(userId: string, tenantId: string): ConsentRecord[] {
    return Array.from(this.consentRecords.values()).filter(
      record => record.userId === userId && record.tenantId === tenantId
    );
  }

  /**
   * Revoke consent
   */
  revokeConsent(consentId: string): boolean {
    const consent = this.consentRecords.get(consentId);
    if (!consent) return false;

    consent.granted = false;
    consent.revokedAt = new Date();
    consent.updatedAt = new Date();

    this.consentRecords.set(consentId, consent);
    return true;
  }

  /**
   * Check if consent is valid
   */
  isConsentValid(userId: string, tenantId: string, consentType: ConsentRecord['consentType']): boolean {
    const consents = this.getConsentRecords(userId, tenantId);
    const consent = consents.find(c => c.consentType === consentType);

    if (!consent) return false;
    if (!consent.granted) return false;
    if (consent.revokedAt) return false;

    return true;
  }

  /**
   * Generate consent report
   */
  generateConsentReport(tenantId: string): {
    totalUsers: number;
    consentsByType: Record<string, number>;
    grantedConsents: number;
    revokedConsents: number;
    expiredConsents: number;
  } {
    const consents = Array.from(this.consentRecords.values()).filter(c => c.tenantId === tenantId);
    const consentsByType: Record<string, number> = {};

    for (const consent of consents) {
      consentsByType[consent.consentType] = (consentsByType[consent.consentType] || 0) + 1;
    }

    return {
      totalUsers: new Set(consents.map(c => c.userId)).size,
      consentsByType,
      grantedConsents: consents.filter(c => c.granted && !c.revokedAt).length,
      revokedConsents: consents.filter(c => !c.granted && c.revokedAt).length,
      expiredConsents: consents.filter(c => c.consentExpiry && c.consentExpiry < new Date()).length
    };
  }

  /**
   * Generate data breach report
   */
  generateDataBreachReport(tenantId: string, breach: {
    incidentDate: Date;
    discoveryDate: Date;
    affectedUsers: string[];
    dataCategories: string[];
    description: string;
    impact: string;
    remediation: string;
  }): string {
    // This would typically generate a formal GDPR breach notification
    // For now, return a summary
    return JSON.stringify({
      tenantId,
      breach,
      reportGenerated: new Date(),
      notificationRequired: breach.affectedUsers.length > 0
    }, null, 2);
  }

  /**
   * Check data retention compliance
   */
  checkRetentionCompliance(tenantId: string): {
    compliant: boolean;
    expiredRecords: DataSubject[];
    expiringSoon: DataSubject[];
  } {
    const subjects = Array.from(this.dataSubjects.values()).filter(s => s.tenantId === tenantId);
    const now = new Date();
    const expiredRecords: DataSubject[] = [];
    const expiringSoon: DataSubject[] = [];

    for (const subject of subjects) {
      if (subject.dataDeletionDate && subject.dataDeletionDate < now) {
        expiredRecords.push(subject);
      } else if (subject.dataDeletionDate) {
        const daysUntilExpiry = Math.floor((subject.dataDeletionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntilExpiry <= 30) {
          expiringSoon.push(subject);
        }
      }
    }

    return {
      compliant: expiredRecords.length === 0,
      expiredRecords,
      expiringSoon
    };
  }

  /**
   * Generate DPIA (Data Protection Impact Assessment)
   */
  generateDPIA(tenantId: string, processing: {
    processName: string;
    description: string;
    dataCategories: string[];
    risks: string[];
    mitigations: string[];
  }): string {
    // This would typically generate a formal DPIA document
    // For now, return a summary
    return JSON.stringify({
      tenantId,
      processing,
      assessmentDate: new Date(),
      requiresDPIA: processing.dataCategories.includes('special_category') || processing.risks.some(r => r.includes('high'))
    }, null, 2);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `gdpr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clear all records
   */
  clearRecords(): void {
    this.dataSubjects.clear();
    this.processingRecords.clear();
    this.consentRecords.clear();
  }

  /**
   * Get statistics
   */
  getStatistics(tenantId: string): {
    totalDataSubjects: number;
    totalProcessingRecords: number;
    totalConsentRecords: number;
    consentsByLegalBasis: Record<string, number>;
  } {
    const subjects = Array.from(this.dataSubjects.values()).filter(s => s.tenantId === tenantId);
    const records = Array.from(this.processingRecords.values()).filter(r => r.tenantId === tenantId);
    const consents = Array.from(this.consentRecords.values()).filter(c => c.tenantId === tenantId);
    const consentsByLegalBasis: Record<string, number> = {};

    for (const subject of subjects) {
      consentsByLegalBasis[subject.legalBasis] = (consentsByLegalBasis[subject.legalBasis] || 0) + 1;
    }

    return {
      totalDataSubjects: subjects.length,
      totalProcessingRecords: records.length,
      totalConsentRecords: consents.length,
      consentsByLegalBasis
    };
  }
}

// Singleton instance
let gdprManagerInstance: GDPRManager | null = null;

/**
 * Get GDPR manager instance
 */
export function getGDPRManager(): GDPRManager {
  if (!gdprManagerInstance) {
    gdprManagerInstance = new GDPRManager();
  }
  return gdprManagerInstance;
}

/**
 * Reset GDPR manager instance
 */
export function resetGDPRManager(): void {
  if (gdprManagerInstance) {
    gdprManagerInstance.clearRecords();
    gdprManagerInstance = null;
  }
}
