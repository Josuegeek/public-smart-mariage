import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

class PDFService {
  // Générer un PDF du livre d'or avec les témoignages sélectionnés
  async generateGuestbookPDF(eventData, testimonials) {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    let yPosition = 20
    const margin = 20
    const contentWidth = pageWidth - 2 * margin

    // Configuration des polices
    pdf.setFont('helvetica')
    
    // Page de titre
    this.addTitlePage(pdf, eventData, pageWidth, pageHeight, margin)
    
    // Nouvelle page pour les témoignages
    pdf.addPage()
    yPosition = 20

    // En-tête des témoignages
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Témoignages Sélectionnés', pageWidth / 2, yPosition, { align: 'center' })
    yPosition += 15

    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Date de génération: ${format(new Date(), 'PPP', { locale: fr })}`, pageWidth / 2, yPosition, { align: 'center' })
    yPosition += 20

    // Ajouter chaque témoignage
    for (let i = 0; i < testimonials.length; i++) {
      const testimonial = testimonials[i]
      
      // Vérifier s'il faut ajouter une nouvelle page
      if (yPosition > pageHeight - 60) {
        pdf.addPage()
        yPosition = 20
      }

      yPosition = this.addTestimonialToPDF(pdf, testimonial, yPosition, margin, contentWidth, i + 1)
    }

    // Pied de page sur la dernière page
    this.addFooter(pdf, pageWidth, pageHeight)

    return pdf
  }

  // Ajouter la page de titre
  addTitlePage(pdf, eventData, pageWidth, pageHeight, margin) {
    const centerX = pageWidth / 2
    
    // Titre principal
    pdf.setFontSize(28)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Livre d\'Or', centerX, 60, { align: 'center' })
    
    // Noms des mariés
    pdf.setFontSize(22)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`${eventData.groom_name} & ${eventData.bride_name}`, centerX, 80, { align: 'center' })
    
    // Date de l'événement
    pdf.setFontSize(16)
    pdf.text(format(new Date(eventData.event_date), 'PPP', { locale: fr }), centerX, 100, { align: 'center' })
    
    // Lieu
    if (eventData.location) {
      pdf.setFontSize(14)
      pdf.text(eventData.location, centerX, 115, { align: 'center' })
    }
    
    // Ligne décorative
    pdf.setLineWidth(0.5)
    pdf.line(margin, 130, pageWidth - margin, 130)
    
    // Message
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'italic')
    pdf.text('Recueil des témoignages et vœux des invités', centerX, 145, { align: 'center' })
    
    // Pied de page de la page de titre
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Généré le ${format(new Date(), 'PPP à HH:mm', { locale: fr })}`, centerX, pageHeight - 20, { align: 'center' })
  }

  // Ajouter un témoignage au PDF
  addTestimonialToPDF(pdf, testimonial, yPosition, margin, contentWidth, testimonialNumber) {
    const lineHeight = 6
    const cardPadding = 10
    
    // Carte du témoignage
    pdf.setDrawColor(200, 200, 200)
    pdf.setFillColor(250, 250, 250)
    pdf.roundedRect(margin, yPosition, contentWidth, 40, 3, 3, 'FD')
    
    yPosition += cardPadding
    
    // Numéro du témoignage
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text(`Témoignage n°${testimonialNumber}`, margin + 5, yPosition)
    
    // Nom de l'invité et date
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text(testimonial.guest_name, margin + 5, yPosition + lineHeight)
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(
      format(new Date(testimonial.created_at), 'PPP à HH:mm', { locale: fr }),
      margin + 5,
      yPosition + lineHeight + 5
    )
    
    // Note (étoiles)
    if (testimonial.rating) {
      const stars = '★'.repeat(testimonial.rating) + '☆'.repeat(5 - testimonial.rating)
      pdf.text(stars, margin + 5, yPosition + lineHeight + 10)
    }
    
    yPosition += 40 + 10
    
    // Message (avec gestion du retour à la ligne automatique)
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'normal')
    
    const lines = pdf.splitTextToSize(testimonial.message, contentWidth - 10)
    const textHeight = lines.length * lineHeight + 10
    
    // Fond pour le message
    pdf.setFillColor(255, 255, 255)
    pdf.rect(margin, yPosition, contentWidth, textHeight, 'F')
    
    // Texte du message
    lines.forEach((line, index) => {
      pdf.text(line, margin + 5, yPosition + 5 + (index * lineHeight))
    })
    
    yPosition += textHeight + 15
    
    return yPosition
  }

  // Ajouter le pied de page
  addFooter(pdf, pageWidth, pageHeight) {
    const pageCount = pdf.internal.getNumberOfPages()
    
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i)
      
      // Ligne de séparation
      pdf.setLineWidth(0.3)
      pdf.line(20, pageHeight - 15, pageWidth - 20, pageHeight - 15)
      
      // Numéro de page
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Page ${i} / ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' })
    }
  }

  // Télécharger le PDF
  async downloadGuestbookPDF(eventData, testimonials) {
    try {
      const pdf = await this.generateGuestbookPDF(eventData, testimonials)
      const fileName = `livre-or-${eventData.groom_name}-${eventData.bride_name}-${format(new Date(), 'yyyy-MM-dd')}.pdf`
      
      pdf.save(fileName)
      return true
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error)
      throw new Error('Impossible de générer le PDF du livre d\'or')
    }
  }

  // Alternative: Générer un PDF à partir d'un composant HTML
  async generatePDFFromHTML(elementId, filename) {
    try {
      const element = document.getElementById(elementId)
      if (!element) {
        throw new Error('Élément HTML non trouvé')
      }

      // Créer un canvas à partir de l'élément
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      
      const imgWidth = 210
      const pageHeight = 297
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0

      // Ajouter l'image au PDF
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(filename)
      return true
    } catch (error) {
      console.error('Erreur lors de la génération du PDF depuis HTML:', error)
      throw new Error('Impossible de générer le PDF depuis l\'élément HTML')
    }
  }
}

export const pdfService = new PDFService()
