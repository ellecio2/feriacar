export interface WhatsAppTemplate {
  name: string;
  content: string;
  variables: string[];
}

export const WHATSAPP_TEMPLATES: Record<string, WhatsAppTemplate> = {
  // Templates de Financiamiento
  finance_approved: {
    name: 'Financiamiento Aprobado',
    content: '🎉 ¡Felicitaciones {clientName}! Tu solicitud de financiamiento para el {vehicle} ha sido APROBADA por {financeCompany}.\n\n' +
      '💰 Monto aprobado: {amount}\n' +
      '📅 Plazo: {months} meses\n' +
      '💵 Cuota mensual: {monthlyPayment}\n\n' +
      '📍 Por favor dirígete al kiosko de {financeCompany} en la feria para completar el proceso.\n' +
      'Ubicación: {kioskLocation}\n\n' +
      '⏰ Este mensaje es válido por 48 horas.',
    variables: ['clientName', 'vehicle', 'financeCompany', 'amount', 'months', 'monthlyPayment', 'kioskLocation']
  },
  
  finance_rejected: {
    name: 'Financiamiento Rechazado',
    content: 'Hola {clientName}, lamentamos informarte que tu solicitud de financiamiento para el {vehicle} no ha sido aprobada.\n\n' +
      '📋 Razón: {reason}\n\n' +
      '💡 Te recomendamos:\n' +
      '• Visitar otros kioskos de financieras en la feria\n' +
      '• Considerar un mayor inicial\n' +
      '• Agregar un codeudor\n\n' +
      '¿Necesitas ayuda? Visítanos en el stand principal.',
    variables: ['clientName', 'vehicle', 'reason']
  },
  
  documents_needed: {
    name: 'Documentos Requeridos',
    content: '📄 Hola {clientName}, para continuar con tu solicitud de financiamiento necesitamos los siguientes documentos:\n\n' +
      '{documents}\n\n' +
      '📱 Puedes cargarlos fácilmente en el siguiente enlace:\n' +
      '{uploadUrl}\n\n' +
      '⏰ Este enlace es válido por {validHours} horas.\n\n' +
      '¿Tienes dudas? Responde a este mensaje.',
    variables: ['clientName', 'documents', 'uploadUrl', 'validHours']
  },
  
  // Templates de GPS - CORREGIDO PARA TURNOS EN LA FERIA
  gps_turn_assigned: {
    name: 'Turno GPS Asignado',
    content: '📡 {clientName}, tu turno para instalación de GPS:\n\n' +
      '🎫 TURNO #{turnNumber}\n' +
      '⏰ Hora estimada: {estimatedTime}\n' +
      '📍 Stand GPS: {gpsStandLocation}\n\n' +
      '🚗 Vehículo: {vehicle}\n\n' +
      '⚠️ IMPORTANTE:\n' +
      '• Presenta este mensaje\n' +
      '• Ten las llaves del vehículo\n' +
      '• Instalación toma 30-45 min\n\n' +
      '💡 Te avisaremos cuando sea tu turno.',
    variables: ['clientName', 'turnNumber', 'estimatedTime', 'gpsStandLocation', 'vehicle']
  },
  
  gps_turn_ready: {
    name: 'Tu Turno GPS Está Listo',
    content: '🔔 ¡{clientName}, ES TU TURNO!\n\n' +
      '🎫 Turno #{turnNumber}\n' +
      '📍 Dirígete YA al stand de GPS\n' +
      'Ubicación: {gpsStandLocation}\n\n' +
      '⏱️ Tienes 15 minutos para presentarte o perderás el turno.\n\n' +
      'Vehículo: {vehicle}',
    variables: ['clientName', 'turnNumber', 'gpsStandLocation', 'vehicle']
  },
  
  gps_installed: {
    name: 'GPS Instalado',
    content: '✅ ¡GPS instalado exitosamente!\n\n' +
      'Hola {clientName}, el dispositivo GPS ha sido instalado en tu {vehicle}.\n\n' +
      '📱 Serial del dispositivo: {serial}\n' +
      '🔧 Técnico: {technicianName}\n' +
      '⏰ Hora: {installTime}\n\n' +
      '🚗 Ya puedes retirar tu vehículo con el dealer.\n\n' +
      '📞 Soporte GPS: {supportPhone}',
    variables: ['clientName', 'vehicle', 'serial', 'technicianName', 'installTime', 'supportPhone']
  },
  
  // Templates de Ventas
  vehicle_ready: {
    name: 'Vehículo Listo para Entrega',
    content: '🎊 ¡Felicitaciones {clientName}!\n\n' +
      'Tu {vehicle} está listo para ser entregado.\n\n' +
      '✅ Financiamiento: Aprobado\n' +
      '✅ Seguro: Activo\n' +
      '✅ GPS: Instalado\n' +
      '✅ Documentos: Completos\n\n' +
      '📍 Retíralo en: Stand {dealerStand}\n' +
      '👤 Preguntar por: {salesPerson}\n\n' +
      '📋 Presenta:\n' +
      '• Cédula de identidad\n' +
      '• Este mensaje\n\n' +
      '¡Disfruta tu nuevo vehículo! 🚗',
    variables: ['clientName', 'vehicle', 'dealerStand', 'salesPerson']
  },
  
  payment_reminder: {
    name: 'Recordatorio de Pago',
    content: '💳 Recordatorio de pago\n\n' +
      'Hola {clientName}, te recordamos que tu cuota de {amount} del {vehicle} vence el {dueDate}.\n\n' +
      '🏦 Puedes pagar en:\n' +
      '{paymentOptions}\n\n' +
      '📱 O paga en línea: {paymentUrl}\n\n' +
      'Referencia: {referenceNumber}',
    variables: ['clientName', 'amount', 'vehicle', 'dueDate', 'paymentOptions', 'paymentUrl', 'referenceNumber']
  },
  
  // Templates de Notificaciones
  price_drop: {
    name: 'Baja de Precio',
    content: '📉 ¡Oportunidad!\n\n' +
      'El {vehicle} que viste ha bajado de precio.\n\n' +
      '💰 Precio anterior: {oldPrice}\n' +
      '🎯 Precio actual: {newPrice}\n' +
      '💸 Ahorras: {savings}\n\n' +
      '⚡ Esta oferta es por tiempo limitado.\n' +
      '👀 {interestedCount} personas están viendo este vehículo ahora.\n\n' +
      '📍 Stand: {dealerStand}',
    variables: ['vehicle', 'oldPrice', 'newPrice', 'savings', 'interestedCount', 'dealerStand']
  },
  
  high_demand_alert: {
    name: 'Alerta de Alta Demanda',
    content: '🔥 ¡Atención {clientName}!\n\n' +
      'El {vehicle} que consultaste tiene alta demanda:\n\n' +
      '👥 {viewCount} personas lo han visto hoy\n' +
      '📋 {applicationCount} solicitudes de financiamiento activas\n' +
      '⏱️ Quedan solo {remainingUnits} unidades\n\n' +
      '💡 Te recomendamos decidir YA.\n\n' +
      '📍 Visítanos en Stand {dealerStand}',
    variables: ['clientName', 'vehicle', 'viewCount', 'applicationCount', 'remainingUnits', 'dealerStand']
  },
  
  // Templates de Stand/Kiosko
  stand_queue_number: {
    name: 'Número de Atención',
    content: '🎫 {clientName}, tu número de atención:\n\n' +
      '🔢 #{queueNumber}\n' +
      '📍 {serviceName}\n' +
      'Stand: {standLocation}\n\n' +
      '👥 Personas antes que tú: {peopleAhead}\n' +
      '⏱️ Tiempo estimado: {estimatedWait} min\n\n' +
      '📱 Te avisaremos cuando sea tu turno.',
    variables: ['clientName', 'queueNumber', 'serviceName', 'standLocation', 'peopleAhead', 'estimatedWait']
  },
  
  your_turn_now: {
    name: 'Es Tu Turno',
    content: '🔔 ¡{clientName}, ES TU TURNO!\n\n' +
      '🎫 Número: #{queueNumber}\n' +
      '📍 Acércate a: {serviceName}\n' +
      'Stand: {standLocation}\n' +
      '👤 Te atenderá: {agentName}\n\n' +
      '⏰ Tienes 5 minutos para presentarte.',
    variables: ['clientName', 'queueNumber', 'serviceName', 'standLocation', 'agentName']
  },
  
  // Template de Bienvenida
  welcome_fair: {
    name: 'Bienvenida a la Feria',
    content: '🎪 ¡Bienvenido a la Feria de Vehículos RD!\n\n' +
      'Hola {clientName}, gracias por visitarnos.\n\n' +
      '📱 Escanea códigos QR en cualquier vehículo para:\n' +
      '• Ver detalles y fotos\n' +
      '• Comparar seguros\n' +
      '• Calcular financiamiento\n' +
      '• Solicitar test drive\n\n' +
      '🏪 Stands disponibles:\n' +
      '• {dealerCount} Dealers\n' +
      '• {financeCount} Financieras\n' +
      '• {insuranceCount} Aseguradoras\n\n' +
      '📍 Estamos hasta las {closingTime}\n\n' +
      '¿Necesitas ayuda? Responde AYUDA.',
    variables: ['clientName', 'dealerCount', 'financeCount', 'insuranceCount', 'closingTime']
  },
  
  // Template de Test Drive
  test_drive_scheduled: {
    name: 'Test Drive Programado',
    content: '🚗 {clientName}, tu test drive está confirmado:\n\n' +
      '🚙 Vehículo: {vehicle}\n' +
      '⏰ Hora: {testDriveTime}\n' +
      '📍 Punto de salida: {meetingPoint}\n' +
      '👤 Asesor: {advisorName}\n\n' +
      '📋 Recuerda traer:\n' +
      '• Licencia de conducir vigente\n' +
      '• Cédula de identidad\n\n' +
      '⏱️ Duración: 15-20 minutos',
    variables: ['clientName', 'vehicle', 'testDriveTime', 'meetingPoint', 'advisorName']
  }
};

// Función helper para obtener las variables de un template
export function getTemplateVariables(templateName: string): string[] {
  const template = WHATSAPP_TEMPLATES[templateName];
  return template ? template.variables : [];
}

// Función helper para validar que todas las variables estén presentes
export function validateTemplateParams(templateName: string, params: Record<string, string>): boolean {
  const requiredVars = getTemplateVariables(templateName);
  return requiredVars.every(varName => params.hasOwnProperty(varName) && params[varName] !== undefined);
}

// Función para renderizar un template con sus parámetros
export function renderTemplate(templateName: string, params: Record<string, string>): string {
  const template = WHATSAPP_TEMPLATES[templateName];
  if (!template) {
    throw new Error(`Template '${templateName}' no encontrado`);
  }

  if (!validateTemplateParams(templateName, params)) {
    throw new Error(`Faltan parámetros requeridos para el template '${templateName}'`);
  }

  let content = template.content;
  
  // Reemplazar todas las variables
  Object.entries(params).forEach(([key, value]) => {
    const regex = new RegExp(`{${key}}`, 'g');
    content = content.replace(regex, value);
  });

  return content;
}

// Exportar lista de nombres de templates para uso en otros módulos
export const TEMPLATE_NAMES = Object.keys(WHATSAPP_TEMPLATES);
