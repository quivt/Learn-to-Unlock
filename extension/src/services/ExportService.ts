import { HistoryService } from './HistoryService'

export class ExportService {
  /**
   * Export all history data as JSON
   */
  static async exportJSON(): Promise<string> {
    try {
      const entries = await HistoryService.getAllEntries()
      
      // Create export object with metadata
      const exportData = {
        exportDate: new Date().toISOString(),
        version: '1.0.0',
        totalEntries: entries.length,
        entries: entries.map((entry) => ({
          id: entry.id,
          taskId: entry.taskId,
          wordId: entry.wordId,
          word: entry.word,
          definition: entry.definition,
          exampleSentence: entry.exampleSentence,
          imageUrl: entry.imageUrl,
          topic: entry.topic,
          topicName: entry.topicName,
          difficulty: entry.difficulty,
          taskType: entry.taskType,
          completedAt: entry.completedAt,
          attemptsRequired: entry.attemptsRequired,
          correctOnFirstTry: entry.correctOnFirstTry,
          timeSpent: entry.timeSpent,
          sessionId: entry.sessionId,
          triggerType: entry.triggerType,
        })),
      }

      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      console.error('[ExportService] Error exporting JSON:', error)
      throw new Error('Failed to export JSON data')
    }
  }

  /**
   * Export all history data as CSV
   */
  static async exportCSV(): Promise<string> {
    try {
      const entries = await HistoryService.getAllEntries()

      // CSV headers
      const headers = [
        'ID',
        'Word',
        'Definition',
        'Example Sentence',
        'Topic',
        'Topic Name',
        'Difficulty',
        'Task Type',
        'Completed At',
        'Attempts Required',
        'Correct on First Try',
        'Time Spent (seconds)',
        'Session ID',
        'Trigger Type',
        'Image URL',
      ]

      // Create CSV rows
      const rows = entries.map((entry) => {
        return [
          entry.id?.toString() || '',
          this.escapeCSV(entry.word),
          this.escapeCSV(entry.definition),
          this.escapeCSV(entry.exampleSentence),
          this.escapeCSV(entry.topic),
          this.escapeCSV(entry.topicName),
          entry.difficulty,
          entry.taskType,
          entry.completedAt,
          entry.attemptsRequired.toString(),
          entry.correctOnFirstTry ? 'Yes' : 'No',
          entry.timeSpent.toString(),
          entry.sessionId,
          entry.triggerType,
          entry.imageUrl || '',
        ]
      })

      // Combine headers and rows
      const csvLines = [
        headers.join(','),
        ...rows.map((row) => row.join(',')),
      ]

      return csvLines.join('\n')
    } catch (error) {
      console.error('[ExportService] Error exporting CSV:', error)
      throw new Error('Failed to export CSV data')
    }
  }

  /**
   * Escape CSV field (handle commas, quotes, newlines)
   */
  private static escapeCSV(value: string): string {
    if (!value) return ''
    
    // If value contains comma, quote, or newline, wrap in quotes and escape quotes
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`
    }
    
    return value
  }

  /**
   * Download file using Blob and URL.createObjectURL
   */
  static downloadFile(content: string, filename: string, mimeType: string): void {
    try {
      // Create Blob
      const blob = new Blob([content], { type: mimeType })
      
      // Create object URL
      const url = URL.createObjectURL(blob)
      
      // Create temporary anchor element
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.style.display = 'none'
      
      // Append to body, click, and remove
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Revoke object URL after a delay to allow download to start
      setTimeout(() => {
        URL.revokeObjectURL(url)
      }, 100)
    } catch (error) {
      console.error('[ExportService] Error downloading file:', error)
      throw new Error('Failed to download file')
    }
  }

  /**
   * Export as JSON and download
   */
  static async exportAndDownloadJSON(): Promise<void> {
    try {
      const jsonContent = await this.exportJSON()
      const filename = `learn-to-unlock-export-${new Date().toISOString().split('T')[0]}.json`
      this.downloadFile(jsonContent, filename, 'application/json')
    } catch (error) {
      console.error('[ExportService] Error exporting and downloading JSON:', error)
      throw error
    }
  }

  /**
   * Export as CSV and download
   */
  static async exportAndDownloadCSV(): Promise<void> {
    try {
      const csvContent = await this.exportCSV()
      const filename = `learn-to-unlock-export-${new Date().toISOString().split('T')[0]}.csv`
      this.downloadFile(csvContent, filename, 'text/csv')
    } catch (error) {
      console.error('[ExportService] Error exporting and downloading CSV:', error)
      throw error
    }
  }
}
