// ===========================
// CASOS DE USO AVANZADOS
// ===========================

// Importar las clases (en un proyecto real, usarías módulos ES6)
// Por ahora, asume que order-processing-system.js está cargado

console.log('\n' + '█'.repeat(70));
console.log('  CASOS DE USO AVANZADOS - SISTEMA DE PROCESAMIENTO DE PEDIDOS');
console.log('█'.repeat(70));

// ========== CASO 1: Sistema Multi-Tenant con diferentes configuraciones ==========
console.log('\n\n🏢 CASO 1: Sistema Multi-Tenant (Diferentes tiendas)');
console.log('─'.repeat(70));

class TenantConfig {
  constructor(tenantName, taxRate, defaultShipping, defaultDiscount) {
    this.tenantName = tenantName;
    this.taxRate = taxRate;
    this.defaultShipping = defaultShipping;
    this.defaultDiscount = defaultDiscount;
  }

  createProcessor() {
    const processor = new OrderProcessor();
    
    // Configurar comandos específicos del tenant
    processor.addCommand(new ValidateOrderCommand());
    processor.addCommand(new CalculateTotalCommand());
    processor.addCommand(new ApplyTaxCommand(this.taxRate));
    processor.addCommand(new ApplyShippingCommand(this.defaultShipping));
    processor.addCommand(new GenerateInvoiceCommand());
    processor.addCommand(new SaveOrderCommand());
    
    // Configurar descuento por defecto
    if (this.defaultDiscount) {
      processor.setDiscountStrategy(this.defaultDiscount);
    }
    
    return processor;
  }
}

// Configuración Tienda USA
const usaTenant = new TenantConfig(
  'USA Store',
  0.08, // 8% tax
  new StandardShipping(),
  new PercentageDiscountStrategy(5)
);

// Configuración Tienda Europa
const europeTenant = new TenantConfig(
  'Europe Store',
  0.21, // 21% VAT
  new InternationalShipping(),
  new PercentageDiscountStrategy(10)
);

// Configuración Tienda Chile
const chileTenant = new TenantConfig(
  'Chile Store',
  0.19, // 19% IVA
  new StandardShipping(),
  new BulkDiscountStrategy(3, 15)
);

// Procesar pedido en tienda USA
console.log('\n📍 Procesando en USA Store:');
const usaProcessor = usaTenant.createProcessor();
const usaAnalytics = new AnalyticsTracker();
usaProcessor.subscribe(usaAnalytics);

const usaOrder = {
  customerInfo: { name: 'John Smith', email: 'john@usa.com' },
  items: [
    { name: 'Product A', price: 50, quantity: 2 }
  ]
};

try {
  const result = usaProcessor.processOrder(usaOrder);
  console.log(`\n✅ Total en USA: $${result.total.toFixed(2)}`);
} catch (error) {
  console.error('Error:', error.message);
}

// Procesar pedido en tienda Europa
console.log('\n📍 Procesando en Europe Store:');
const europeProcessor = europeTenant.createProcessor();
europeProcessor.subscribe(new OrderLogger());

const europeOrder = {
  customerInfo: { name: 'Pierre Dubois', email: 'pierre@europe.com' },
  items: [
    { name: 'Product B', price: 50, quantity: 2 }
  ]
};

try {
  const result = europeProcessor.processOrder(europeOrder);
  console.log(`\n✅ Total en Europe: €${result.total.toFixed(2)}`);
} catch (error) {
  console.error('Error:', error.message);
}

// ========== CASO 2: Sistema de Descuentos Combinados ==========
console.log('\n\n💰 CASO 2: Estrategia de Descuentos Combinados');
console.log('─'.repeat(70));

class CompositeDiscountStrategy extends DiscountStrategy {
  constructor(strategies) {
    super();
    this.strategies = strategies;
  }

  apply(amount, itemCount = 0) {
    let currentAmount = amount;
    const appliedDiscounts = [];

    this.strategies.forEach(strategy => {
      const originalAmount = currentAmount;
      currentAmount = strategy.apply(currentAmount, itemCount);
      
      if (currentAmount < originalAmount) {
        appliedDiscounts.push({
          name: strategy.getDescription(),
          amount: originalAmount - currentAmount
        });
      }
    });

    return currentAmount;
  }

  getDescription() {
    return `Descuentos combinados: ${this.strategies.map(s => s.getDescription()).join(' + ')}`;
  }
}

// Aplicar múltiples descuentos
const compositeProcessor = new OrderProcessor();
compositeProcessor.subscribe(new NotificationService());

// Combinar: 10% descuento general + $20 cupón + 5% descuento por volumen
const multiDiscountStrategy = new CompositeDiscountStrategy([
  new PercentageDiscountStrategy(10),
  new FixedAmountDiscountStrategy(20),
  new BulkDiscountStrategy(3, 5)
]);

compositeProcessor.setDiscountStrategy(multiDiscountStrategy);
compositeProcessor.addCommand(new ValidateOrderCommand());
compositeProcessor.addCommand(new CalculateTotalCommand());
compositeProcessor.addCommand(new ApplyTaxCommand(0.16));
compositeProcessor.addCommand(new SaveOrderCommand());

const multiDiscountOrder = {
  customerInfo: { name: 'Cliente VIP', email: 'vip@example.com' },
  items: [
    { name: 'Producto Premium 1', price: 200, quantity: 2 },
    { name: 'Producto Premium 2', price: 150, quantity: 2 }
  ]
};

try {
  const result = compositeProcessor.processOrder(multiDiscountOrder);
  compositeProcessor.printOrderSummary(result);
} catch (error) {
  console.error('Error:', error.message);
}

// ========== CASO 3: Pipeline Condicional de Comandos ==========
console.log('\n\n🔀 CASO 3: Pipeline Condicional');
console.log('─'.repeat(70));

class ConditionalCommand extends Command {
  constructor(condition, command) {
    super();
    this.condition = condition;
    this.command = command;
  }

  execute(order) {
    if (this.condition(order)) {
      console.log(`✓ Condición cumplida, ejecutando ${this.command.constructor.name}`);
      this.command.execute(order);
    } else {
      console.log(`⊘ Condición no cumplida, omitiendo ${this.command.constructor.name}`);
    }
  }
}

class FreeGiftCommand extends Command {
  constructor(giftName) {
    super();
    this.giftName = giftName;
  }

  execute(order) {
    order.items.push({ name: this.giftName, price: 0, quantity: 1, isFreeGift: true });
    console.log(`✓ Regalo agregado: ${this.giftName}`);
  }
}

class LoyaltyPointsCommand extends Command {
  constructor(pointsPerDollar = 1) {
    super();
    this.pointsPerDollar = pointsPerDollar;
  }

  execute(order) {
    order.loyaltyPoints = Math.floor(order.total * this.pointsPerDollar);
    console.log(`✓ Puntos de lealtad otorgados: ${order.loyaltyPoints}`);
  }
}

const conditionalProcessor = new OrderProcessor();

// Agregar comandos básicos
conditionalProcessor.addCommand(new ValidateOrderCommand());
conditionalProcessor.addCommand(new CalculateTotalCommand());

// Comando condicional: Regalo gratis si el total > $500
conditionalProcessor.addCommand(
  new ConditionalCommand(
    (order) => order.total > 500,
    new FreeGiftCommand('Mochila de regalo')
  )
);

// Comando condicional: Envío gratis si el total > $200
conditionalProcessor.addCommand(
  new ConditionalCommand(
    (order) => order.total > 200,
    new ApplyShippingCommand(new StandardShipping())
  )
);

// Comando condicional: Puntos dobles si es fin de semana
conditionalProcessor.addCommand(
  new ConditionalCommand(
    (order) => {
      const day = new Date().getDay();
      return day === 0 || day === 6; // Domingo o Sábado
    },
    new LoyaltyPointsCommand(2)
  )
);

conditionalProcessor.addCommand(new ApplyTaxCommand(0.16));
conditionalProcessor.addCommand(new SaveOrderCommand());

const conditionalOrder = {
  customerInfo: { name: 'Cliente Especial', email: 'special@example.com' },
  items: [
    { name: 'Laptop Gaming', price: 1200, quantity: 1 },
    { name: 'Mouse Gaming', price: 80, quantity: 1 }
  ]
};

try {
  const result = conditionalProcessor.processOrder(conditionalOrder);
  conditionalProcessor.printOrderSummary(result);
  
  if (result.loyaltyPoints) {
    console.log(`\n🎁 Puntos de lealtad ganados: ${result.loyaltyPoints}`);
  }
} catch (error) {
  console.error('Error:', error.message);
}

// ========== CASO 4: Sistema de Carrito con Múltiples Operaciones ==========
console.log('\n\n🛒 CASO 4: Sistema de Carrito Avanzado');
console.log('─'.repeat(70));

class ShoppingCart {
  constructor() {
    this.items = [];
    this.appliedCoupons = [];
  }

  addItem(name, price, quantity = 1) {
    const existingItem = this.items.find(item => item.name === name);
    
    if (existingItem) {
      existingItem.quantity += quantity;
      console.log(`✓ Cantidad actualizada: ${name} x${existingItem.quantity}`);
    } else {
      this.items.push({ name, price, quantity });
      console.log(`✓ Item agregado: ${name} x${quantity} - $${price}`);
    }
  }

  removeItem(name) {
    const index = this.items.findIndex(item => item.name === name);
    if (index !== -1) {
      const removed = this.items.splice(index, 1)[0];
      console.log(`✓ Item removido: ${removed.name}`);
      return removed;
    }
    console.log(`⚠️  Item no encontrado: ${name}`);
    return null;
  }

  updateQuantity(name, quantity) {
    const item = this.items.find(item => item.name === name);
    if (item) {
      item.quantity = quantity;
      console.log(`✓ Cantidad actualizada: ${name} x${quantity}`);
    }
  }

  applyCoupon(code, discount) {
    this.appliedCoupons.push({ code, discount });
    console.log(`✓ Cupón aplicado: ${code}`);
  }

  clear() {
    this.items = [];
    this.appliedCoupons = [];
    console.log('✓ Carrito vaciado');
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  checkout(customerInfo) {
    return {
      customerInfo,
      items: [...this.items],
      coupons: [...this.appliedCoupons]
    };
  }

  showCart() {
    console.log('\n📦 Contenido del carrito:');
    this.items.forEach((item, i) => {
      console.log(`  ${i + 1}. ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`);
    });
    console.log(`\nSubtotal: $${this.getTotal().toFixed(2)}`);
  }
}

// Simular experiencia de compra completa
console.log('\n🛍️  Iniciando sesión de compra...');

const cart = new ShoppingCart();

// Agregar productos
cart.addItem('Smartphone Samsung', 699.99, 1);
cart.addItem('Funda Protectora', 19.99, 1);
cart.addItem('Cargador Rápido', 29.99, 2);
cart.addItem('Auriculares Bluetooth', 89.99, 1);

cart.showCart();

// Modificar carrito
console.log('\n🔄 Modificando carrito...');
cart.updateQuantity('Cargador Rápido', 3);
cart.removeItem('Auriculares Bluetooth');
cart.addItem('Auriculares Premium', 149.99, 1);

cart.showCart();

// Aplicar cupones
console.log('\n🎫 Aplicando cupones...');
cart.applyCoupon('SUMMER2024', 15);
cart.applyCoupon('FIRSTBUY10', 10);

// Procesar checkout
console.log('\n💳 Procesando checkout...');

const checkoutProcessor = new OrderProcessor();
checkoutProcessor.subscribe(new OrderLogger());
checkoutProcessor.subscribe(new AnalyticsTracker());

// Aplicar cupones como estrategia de descuento
const totalCouponDiscount = cart.appliedCoupons.reduce((sum, c) => sum + c.discount, 0);
checkoutProcessor.setDiscountStrategy(new FixedAmountDiscountStrategy(totalCouponDiscount));

checkoutProcessor.addCommand(new ValidateOrderCommand());
checkoutProcessor.addCommand(new CalculateTotalCommand());
checkoutProcessor.addCommand(new ApplyTaxCommand(0.16));
checkoutProcessor.addCommand(new ApplyShippingCommand(new ExpressShipping()));
checkoutProcessor.addCommand(new GenerateInvoiceCommand());
checkoutProcessor.addCommand(new SaveOrderCommand());
checkoutProcessor.addCommand(new SendConfirmationEmailCommand());

const checkoutOrder = cart.checkout({
  name: 'Roberto Martínez',
  email: 'roberto.martinez@email.com',
  phone: '+56987654321',
  address: 'Av. Providencia 123, Santiago'
});

try {
  const finalOrder = checkoutProcessor.processOrder(checkoutOrder);
  checkoutProcessor.printOrderSummary(finalOrder);
  
  // Vaciar carrito después del checkout exitoso
  cart.clear();
  console.log('\n✅ Compra completada exitosamente');
  
} catch (error) {
  console.error('❌ Error en checkout:', error.message);
}

// ========== CASO 5: Sistema de Auditoría y Rollback ==========
console.log('\n\n📋 CASO 5: Sistema con Auditoría y Rollback');
console.log('─'.repeat(70));

class AuditLogger {
  constructor() {
    this.auditLog = [];
  }

  update(event) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: event.type,
      orderId: event.order?.id,
      details: event
    };
    
    this.auditLog.push(logEntry);
    console.log(`📝 Audit: ${event.type} registrado`);
  }

  getAuditLog() {
    return this.auditLog;
  }

  printAuditLog() {
    console.log('\n📊 LOG DE AUDITORÍA:');
    this.auditLog.forEach((entry, i) => {
      console.log(`\n[${i + 1}] ${entry.timestamp}`);
      console.log(`    Tipo: ${entry.type}`);
      if (entry.orderId) {
        console.log(`    Order ID: ${entry.orderId}`);
      }
    });
  }
}

class TransactionCommand extends Command {
  constructor(command) {
    super();
    this.command = command;
    this.executed = false;
    this.snapshot = null;
  }

  execute(order) {
    // Guardar snapshot antes de ejecutar
    this.snapshot = JSON.parse(JSON.stringify(order));
    this.command.execute(order);
    this.executed = true;
  }

  rollback(order) {
    if (this.executed && this.snapshot) {
      Object.assign(order, this.snapshot);
      console.log(`↩️  Rollback de ${this.command.constructor.name}`);
      this.executed = false;
    }
  }
}

const auditLogger = new AuditLogger();
const auditProcessor = new OrderProcessor();
auditProcessor.subscribe(auditLogger);
auditProcessor.subscribe(new NotificationService());

// Envolver comandos en transacciones
const transactionalCommands = [
  new TransactionCommand(new ValidateOrderCommand()),
  new TransactionCommand(new CalculateTotalCommand()),
  new TransactionCommand(new ApplyTaxCommand(0.16)),
  new TransactionCommand(new SaveOrderCommand())
];

transactionalCommands.forEach(cmd => auditProcessor.addCommand(cmd));

const auditOrder = {
  customerInfo: { name: 'Test User', email: 'test@example.com' },
  items: [
    { name: 'Test Product', price: 100, quantity: 1 }
  ]
};

try {
  const result = auditProcessor.processOrder(auditOrder);
  console.log('\n✅ Pedido procesado con auditoría');
  
  // Mostrar log de auditoría
  auditLogger.printAuditLog();
  
} catch (error) {
  console.error('❌ Error:', error.message);
  
  // Realizar rollback en caso de error
  console.log('\n⚠️  Iniciando rollback...');
  transactionalCommands.reverse().forEach(cmd => {
    if (cmd.executed) {
      cmd.rollback(auditOrder);
    }
  });
}

// ========== RESUMEN FINAL ==========
console.log('\n\n' + '█'.repeat(70));
console.log('✅ CASOS DE USO AVANZADOS COMPLETADOS');
console.log('█'.repeat(70));
console.log('\nCasos demostrados:');
console.log('  1. ✓ Sistema Multi-Tenant con configuraciones diferentes');
console.log('  2. ✓ Estrategia de Descuentos Combinados');
console.log('  3. ✓ Pipeline Condicional de Comandos');
console.log('  4. ✓ Sistema de Carrito Completo');
console.log('  5. ✓ Sistema con Auditoría y Rollback');
console.log('\n' + '█'.repeat(70) + '\n');