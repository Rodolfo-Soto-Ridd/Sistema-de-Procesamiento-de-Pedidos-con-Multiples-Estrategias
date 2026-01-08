// ===========================
// PATRON OBSERVER (Base)
// ===========================

class Subject {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    this.observers.push(observer);
    console.log(`✓ Observer ${observer.constructor.name} suscrito`);
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
    console.log(`✓ Observer ${observer.constructor.name} desuscrito`);
  }

  notify(data) {
    this.observers.forEach(observer => observer.update(data));
  }
}

// ===========================
// ESTRATEGIAS DE DESCUENTO
// ===========================

class DiscountStrategy {
  apply(amount) {
    throw new Error('Método apply() debe ser implementado');
  }

  getDescription() {
    throw new Error('Método getDescription() debe ser implementado');
  }
}

class NoDiscountStrategy extends DiscountStrategy {
  apply(amount) {
    return amount;
  }

  getDescription() {
    return 'Sin descuento';
  }
}

class PercentageDiscountStrategy extends DiscountStrategy {
  constructor(percentage) {
    super();
    this.percentage = percentage;
  }

  apply(amount) {
    return amount * (1 - this.percentage / 100);
  }

  getDescription() {
    return `Descuento del ${this.percentage}%`;
  }
}

class FixedAmountDiscountStrategy extends DiscountStrategy {
  constructor(discountAmount) {
    super();
    this.discountAmount = discountAmount;
  }

  apply(amount) {
    return Math.max(0, amount - this.discountAmount);
  }

  getDescription() {
    return `Descuento fijo de $${this.discountAmount}`;
  }
}

class BulkDiscountStrategy extends DiscountStrategy {
  constructor(minItems, percentage) {
    super();
    this.minItems = minItems;
    this.percentage = percentage;
  }

  apply(amount, itemCount = 0) {
    if (itemCount >= this.minItems) {
      return amount * (1 - this.percentage / 100);
    }
    return amount;
  }

  getDescription() {
    return `Descuento del ${this.percentage}% para ${this.minItems}+ items`;
  }
}

class SeasonalDiscountStrategy extends DiscountStrategy {
  constructor(percentage, startDate, endDate) {
    super();
    this.percentage = percentage;
    this.startDate = startDate;
    this.endDate = endDate;
  }

  apply(amount) {
    const now = new Date();
    if (now >= this.startDate && now <= this.endDate) {
      return amount * (1 - this.percentage / 100);
    }
    return amount;
  }

  getDescription() {
    return `Descuento temporal del ${this.percentage}%`;
  }
}

// ===========================
// ESTRATEGIAS DE ENVÍO
// ===========================

class ShippingStrategy {
  calculate(order) {
    throw new Error('Método calculate() debe ser implementado');
  }

  getDescription() {
    throw new Error('Método getDescription() debe ser implementado');
  }
}

class StandardShipping extends ShippingStrategy {
  calculate(order) {
    return order.total > 100 ? 0 : 10;
  }

  getDescription() {
    return 'Envío estándar (Gratis en compras >$100)';
  }
}

class ExpressShipping extends ShippingStrategy {
  calculate(order) {
    return 25;
  }

  getDescription() {
    return 'Envío express (24-48h)';
  }
}

class InternationalShipping extends ShippingStrategy {
  calculate(order) {
    return order.total * 0.15;
  }

  getDescription() {
    return 'Envío internacional (15% del total)';
  }
}

// ===========================
// COMANDOS
// ===========================

class Command {
  execute(order) {
    throw new Error('Método execute() debe ser implementado');
  }
}

class ValidateOrderCommand extends Command {
  execute(order) {
    if (!order.items || order.items.length === 0) {
      throw new Error('❌ Pedido vacío - debe contener al menos un item');
    }

    if (!order.customerInfo || !order.customerInfo.email) {
      throw new Error('❌ Información del cliente incompleta');
    }

    console.log('✓ Pedido validado correctamente');
  }
}

class CalculateTotalCommand extends Command {
  execute(order) {
    order.subtotal = order.items.reduce((sum, item) => {
      return sum + (item.price * (item.quantity || 1));
    }, 0);
    
    order.total = order.subtotal;
    console.log(`✓ Subtotal calculado: $${order.subtotal.toFixed(2)}`);
  }
}

class ApplyTaxCommand extends Command {
  constructor(taxRate = 0.16) {
    super();
    this.taxRate = taxRate;
  }

  execute(order) {
    order.tax = order.total * this.taxRate;
    order.total += order.tax;
    console.log(`✓ Impuestos aplicados (${this.taxRate * 100}%): $${order.tax.toFixed(2)}`);
  }
}

class ApplyShippingCommand extends Command {
  constructor(shippingStrategy) {
    super();
    this.shippingStrategy = shippingStrategy;
  }

  execute(order) {
    order.shipping = this.shippingStrategy.calculate(order);
    order.total += order.shipping;
    console.log(`✓ Envío calculado (${this.shippingStrategy.getDescription()}): $${order.shipping.toFixed(2)}`);
  }
}

class GenerateInvoiceCommand extends Command {
  execute(order) {
    order.invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    order.invoiceDate = new Date().toISOString();
    console.log(`✓ Factura generada: ${order.invoiceNumber}`);
  }
}

class SaveOrderCommand extends Command {
  execute(order) {
    order.id = `ORD-${Date.now()}`;
    order.status = 'PROCESSED';
    order.createdAt = new Date().toISOString();
    console.log(`✓ Pedido guardado con ID: ${order.id}`);
  }
}

class SendConfirmationEmailCommand extends Command {
  execute(order) {
    // Simular envío de email
    console.log(`✓ Email de confirmación enviado a: ${order.customerInfo.email}`);
  }
}

class UpdateInventoryCommand extends Command {
  execute(order) {
    order.items.forEach(item => {
      console.log(`✓ Inventario actualizado: ${item.name} (-${item.quantity || 1})`);
    });
  }
}

// ===========================
// OBSERVERS
// ===========================

class OrderLogger {
  update(event) {
    const timestamp = new Date().toLocaleString();
    console.log(`\n[${timestamp}] LOG: ${event.type}`);
    
    if (event.type === 'order_processed') {
      console.log(`   - Pedido ID: ${event.order.id}`);
      console.log(`   - Total: $${event.order.total.toFixed(2)}`);
      console.log(`   - Items: ${event.order.items.length}`);
    } else if (event.type === 'error') {
      console.log(`   - Error: ${event.error}`);
    }
  }
}

class AnalyticsTracker {
  constructor() {
    this.orderCount = 0;
    this.totalRevenue = 0;
  }

  update(event) {
    if (event.type === 'order_processed') {
      this.orderCount++;
      this.totalRevenue += event.order.total;
      console.log(`\n📊 ANALYTICS: Pedido #${this.orderCount} procesado`);
      console.log(`   - Revenue total acumulado: $${this.totalRevenue.toFixed(2)}`);
    }
  }

  getStats() {
    return {
      orders: this.orderCount,
      revenue: this.totalRevenue,
      averageOrder: this.orderCount > 0 ? this.totalRevenue / this.orderCount : 0
    };
  }
}

class NotificationService {
  update(event) {
    if (event.type === 'order_processed') {
      console.log(`\n🔔 NOTIFICACIÓN: Nuevo pedido procesado`);
      console.log(`   - Cliente: ${event.order.customerInfo.name}`);
      console.log(`   - Total: $${event.order.total.toFixed(2)}`);
    } else if (event.type === 'error') {
      console.log(`\n⚠️  ALERTA: Error en procesamiento`);
      console.log(`   - Mensaje: ${event.error}`);
    }
  }
}

// ===========================
// PROCESADOR DE PEDIDOS
// ===========================

class OrderProcessor extends Subject {
  constructor() {
    super();
    this.commands = [];
    this.discountStrategy = null;
  }

  setDiscountStrategy(strategy) {
    this.discountStrategy = strategy;
    if (strategy) {
      console.log(`\n💰 Estrategia de descuento configurada: ${strategy.getDescription()}`);
    }
  }

  addCommand(command) {
    this.commands.push(command);
  }

  clearCommands() {
    this.commands = [];
    console.log('✓ Pipeline de comandos limpiado');
  }

  processOrder(order) {
    console.log('\n' + '='.repeat(60));
    console.log('🛒 PROCESANDO PEDIDO');
    console.log('='.repeat(60));

    try {
      // Ejecutar comandos en orden
      this.commands.forEach((command, index) => {
        console.log(`\nPaso ${index + 1}: ${command.constructor.name}`);
        command.execute(order);
      });

      // Aplicar descuento si existe estrategia
      if (this.discountStrategy) {
        const originalTotal = order.total;
        const itemCount = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
        
        order.total = this.discountStrategy.apply(order.total, itemCount);
        order.discount = originalTotal - order.total;
        
        console.log(`\n✓ Descuento aplicado: -$${order.discount.toFixed(2)}`);
        console.log(`  (${this.discountStrategy.getDescription()})`);
      }

      // Notificar observers de éxito
      this.notify({ type: 'order_processed', order });

      console.log('\n' + '='.repeat(60));
      console.log('✅ PEDIDO PROCESADO EXITOSAMENTE');
      console.log('='.repeat(60));

      return order;

    } catch (error) {
      // Notificar observers de error
      this.notify({ type: 'error', error: error.message, order });
      
      console.log('\n' + '='.repeat(60));
      console.log('❌ ERROR EN PROCESAMIENTO');
      console.log('='.repeat(60));
      console.error(`\nError: ${error.message}`);
      
      throw error;
    }
  }

  printOrderSummary(order) {
    console.log('\n' + '─'.repeat(60));
    console.log('📋 RESUMEN DEL PEDIDO');
    console.log('─'.repeat(60));
    console.log(`ID: ${order.id}`);
    console.log(`Cliente: ${order.customerInfo.name}`);
    console.log(`Email: ${order.customerInfo.email}`);
    console.log(`\nItems:`);
    order.items.forEach((item, i) => {
      const qty = item.quantity || 1;
      console.log(`  ${i + 1}. ${item.name} x${qty} - $${(item.price * qty).toFixed(2)}`);
    });
    console.log(`\nSubtotal: $${order.subtotal.toFixed(2)}`);
    if (order.tax) console.log(`Impuestos: $${order.tax.toFixed(2)}`);
    if (order.shipping) console.log(`Envío: $${order.shipping.toFixed(2)}`);
    if (order.discount) console.log(`Descuento: -$${order.discount.toFixed(2)}`);
    console.log(`\nTOTAL: $${order.total.toFixed(2)}`);
    console.log('─'.repeat(60));
  }
}

// ===========================
// EJEMPLOS DE USO
// ===========================

console.log('\n' + '█'.repeat(60));
console.log('  SISTEMA DE PROCESAMIENTO DE PEDIDOS');
console.log('  Strategy + Command + Observer Patterns');
console.log('█'.repeat(60));

// ========== EJEMPLO 1: Pedido básico con descuento porcentual ==========
console.log('\n\n🎯 EJEMPLO 1: Pedido con descuento del 15%');
console.log('─'.repeat(60));

const processor1 = new OrderProcessor();

// Configurar observers
const logger = new OrderLogger();
const analytics = new AnalyticsTracker();
const notifications = new NotificationService();

processor1.subscribe(logger);
processor1.subscribe(analytics);
processor1.subscribe(notifications);

// Configurar estrategia de descuento
processor1.setDiscountStrategy(new PercentageDiscountStrategy(15));

// Configurar pipeline de comandos
processor1.addCommand(new ValidateOrderCommand());
processor1.addCommand(new CalculateTotalCommand());
processor1.addCommand(new ApplyTaxCommand(0.16));
processor1.addCommand(new ApplyShippingCommand(new StandardShipping()));
processor1.addCommand(new GenerateInvoiceCommand());
processor1.addCommand(new SaveOrderCommand());
processor1.addCommand(new UpdateInventoryCommand());
processor1.addCommand(new SendConfirmationEmailCommand());

const order1 = {
  customerInfo: {
    name: 'Juan Pérez',
    email: 'juan.perez@email.com',
    phone: '+56912345678'
  },
  items: [
    { name: 'Laptop HP', price: 899.99, quantity: 1 },
    { name: 'Mouse Logitech', price: 29.99, quantity: 2 },
    { name: 'Teclado Mecánico', price: 79.99, quantity: 1 }
  ]
};

try {
  const processedOrder1 = processor1.processOrder(order1);
  processor1.printOrderSummary(processedOrder1);
} catch (error) {
  console.error('Error al procesar pedido 1');
}

// ========== EJEMPLO 2: Pedido con descuento por volumen ==========
console.log('\n\n🎯 EJEMPLO 2: Pedido grande con descuento por volumen');
console.log('─'.repeat(60));

const processor2 = new OrderProcessor();
processor2.subscribe(logger);
processor2.subscribe(analytics);

// Descuento del 20% si hay 5 o más items
processor2.setDiscountStrategy(new BulkDiscountStrategy(5, 20));

processor2.addCommand(new ValidateOrderCommand());
processor2.addCommand(new CalculateTotalCommand());
processor2.addCommand(new ApplyTaxCommand(0.16));
processor2.addCommand(new ApplyShippingCommand(new ExpressShipping()));
processor2.addCommand(new SaveOrderCommand());

const order2 = {
  customerInfo: {
    name: 'María González',
    email: 'maria.gonzalez@empresa.com'
  },
  items: [
    { name: 'Monitor 24"', price: 199.99, quantity: 3 },
    { name: 'Cable HDMI', price: 12.99, quantity: 3 },
    { name: 'Soporte Monitor', price: 39.99, quantity: 2 }
  ]
};

try {
  const processedOrder2 = processor2.processOrder(order2);
  processor2.printOrderSummary(processedOrder2);
} catch (error) {
  console.error('Error al procesar pedido 2');
}

// ========== EJEMPLO 3: Pedido sin descuento - Envío internacional ==========
console.log('\n\n🎯 EJEMPLO 3: Pedido internacional sin descuento');
console.log('─'.repeat(60));

const processor3 = new OrderProcessor();
processor3.subscribe(analytics);
processor3.subscribe(notifications);

processor3.setDiscountStrategy(new NoDiscountStrategy());

processor3.addCommand(new ValidateOrderCommand());
processor3.addCommand(new CalculateTotalCommand());
processor3.addCommand(new ApplyTaxCommand(0.10)); // Impuesto reducido internacional
processor3.addCommand(new ApplyShippingCommand(new InternationalShipping()));
processor3.addCommand(new SaveOrderCommand());

const order3 = {
  customerInfo: {
    name: 'Carlos Silva',
    email: 'carlos.silva@global.com'
  },
  items: [
    { name: 'Smartphone Samsung', price: 699.99, quantity: 1 },
    { name: 'Funda Protectora', price: 19.99, quantity: 1 }
  ]
};

try {
  const processedOrder3 = processor3.processOrder(order3);
  processor3.printOrderSummary(processedOrder3);
} catch (error) {
  console.error('Error al procesar pedido 3');
}

// ========== EJEMPLO 4: Pedido con descuento fijo ==========
console.log('\n\n🎯 EJEMPLO 4: Pedido con cupón de $50 de descuento');
console.log('─'.repeat(60));

const processor4 = new OrderProcessor();
processor4.subscribe(logger);
processor4.subscribe(analytics);

processor4.setDiscountStrategy(new FixedAmountDiscountStrategy(50));

processor4.addCommand(new ValidateOrderCommand());
processor4.addCommand(new CalculateTotalCommand());
processor4.addCommand(new ApplyTaxCommand(0.16));
processor4.addCommand(new ApplyShippingCommand(new StandardShipping()));
processor4.addCommand(new SaveOrderCommand());

const order4 = {
  customerInfo: {
    name: 'Ana Torres',
    email: 'ana.torres@email.com'
  },
  items: [
    { name: 'Tablet iPad', price: 449.99, quantity: 1 },
    { name: 'Apple Pencil', price: 99.99, quantity: 1 }
  ]
};

try {
  const processedOrder4 = processor4.processOrder(order4);
  processor4.printOrderSummary(processedOrder4);
} catch (error) {
  console.error('Error al procesar pedido 4');
}

// ========== EJEMPLO 5: Manejo de errores - Pedido inválido ==========
console.log('\n\n🎯 EJEMPLO 5: Manejo de errores - Pedido sin items');
console.log('─'.repeat(60));

const processor5 = new OrderProcessor();
processor5.subscribe(notifications);

processor5.addCommand(new ValidateOrderCommand());
processor5.addCommand(new CalculateTotalCommand());

const order5 = {
  customerInfo: {
    name: 'Pedro Ramírez',
    email: 'pedro.ramirez@email.com'
  },
  items: [] // Pedido vacío - generará error
};

try {
  processor5.processOrder(order5);
} catch (error) {
  console.log('\n⚠️  Pedido rechazado correctamente por validación');
}

// ========== ESTADÍSTICAS FINALES ==========
console.log('\n\n' + '█'.repeat(60));
console.log('📊 ESTADÍSTICAS FINALES');
console.log('█'.repeat(60));

const stats = analytics.getStats();
console.log(`\nPedidos procesados exitosamente: ${stats.orders}`);
console.log(`Revenue total: $${stats.revenue.toFixed(2)}`);
console.log(`Ticket promedio: $${stats.averageOrder.toFixed(2)}`);

console.log('\n' + '█'.repeat(60));
console.log('✅ Sistema ejecutado correctamente');
console.log('█'.repeat(60) + '\n');    