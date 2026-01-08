// ===========================
// PRUEBAS UNITARIAS
// ===========================
// Este archivo contiene pruebas manuales para verificar el sistema
// En un proyecto real, usarías Jest, Mocha, o similar

console.log('\n' + '█'.repeat(70));
console.log('  SUITE DE PRUEBAS - SISTEMA DE PROCESAMIENTO DE PEDIDOS');
console.log('█'.repeat(70));

// Función helper para pruebas
function assert(condition, testName, errorMessage) {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    return true;
  } else {
    console.log(`❌ FAIL: ${testName}`);
    if (errorMessage) {
      console.log(`   Error: ${errorMessage}`);
    }
    return false;
  }
}

function assertThrows(fn, testName) {
  try {
    fn();
    console.log(`❌ FAIL: ${testName} (no lanzó error)`);
    return false;
  } catch (error) {
    console.log(`✅ PASS: ${testName} (error: ${error.message})`);
    return true;
  }
}

let passedTests = 0;
let failedTests = 0;

function recordResult(passed) {
  if (passed) {
    passedTests++;
  } else {
    failedTests++;
  }
}

// ========== PRUEBAS DE ESTRATEGIAS DE DESCUENTO ==========
console.log('\n\n🧪 TEST SUITE 1: Estrategias de Descuento');
console.log('─'.repeat(70));

// Test 1.1: NoDiscountStrategy
recordResult(assert(
  new NoDiscountStrategy().apply(100) === 100,
  'NoDiscountStrategy no modifica el monto',
  'El monto debería permanecer igual'
));

// Test 1.2: PercentageDiscountStrategy - 10%
recordResult(assert(
  Math.abs(new PercentageDiscountStrategy(10).apply(100) - 90) < 0.01,
  'PercentageDiscountStrategy calcula 10% correctamente',
  'Esperado: 90, Obtenido: ' + new PercentageDiscountStrategy(10).apply(100)
));

// Test 1.3: PercentageDiscountStrategy - 50%
recordResult(assert(
  Math.abs(new PercentageDiscountStrategy(50).apply(200) - 100) < 0.01,
  'PercentageDiscountStrategy calcula 50% correctamente',
  'Esperado: 100'
));

// Test 1.4: FixedAmountDiscountStrategy
recordResult(assert(
  new FixedAmountDiscountStrategy(25).apply(100) === 75,
  'FixedAmountDiscountStrategy resta correctamente',
  'Esperado: 75'
));

// Test 1.5: FixedAmountDiscountStrategy no da negativo
recordResult(assert(
  new FixedAmountDiscountStrategy(150).apply(100) === 0,
  'FixedAmountDiscountStrategy no permite valores negativos',
  'Esperado: 0'
));

// Test 1.6: BulkDiscountStrategy - con items suficientes
recordResult(assert(
  Math.abs(new BulkDiscountStrategy(5, 20).apply(100, 6) - 80) < 0.01,
  'BulkDiscountStrategy aplica descuento cuando se cumple mínimo',
  'Esperado: 80'
));

// Test 1.7: BulkDiscountStrategy - sin items suficientes
recordResult(assert(
  new BulkDiscountStrategy(5, 20).apply(100, 3) === 100,
  'BulkDiscountStrategy no aplica descuento cuando no se cumple mínimo',
  'Esperado: 100'
));

// ========== PRUEBAS DE ESTRATEGIAS DE ENVÍO ==========
console.log('\n\n🧪 TEST SUITE 2: Estrategias de Envío');
console.log('─'.repeat(70));

// Test 2.1: StandardShipping - gratis sobre $100
recordResult(assert(
  new StandardShipping().calculate({ total: 150 }) === 0,
  'StandardShipping es gratis para pedidos >$100',
  'Esperado: 0'
));

// Test 2.2: StandardShipping - con costo bajo $100
recordResult(assert(
  new StandardShipping().calculate({ total: 50 }) === 10,
  'StandardShipping cobra $10 para pedidos <$100',
  'Esperado: 10'
));

// Test 2.3: ExpressShipping
recordResult(assert(
  new ExpressShipping().calculate({ total: 100 }) === 25,
  'ExpressShipping siempre cobra $25',
  'Esperado: 25'
));

// Test 2.4: InternationalShipping
recordResult(assert(
  new InternationalShipping().calculate({ total: 100 }) === 15,
  'InternationalShipping cobra 15% del total',
  'Esperado: 15'
));

// ========== PRUEBAS DE COMANDOS ==========
console.log('\n\n🧪 TEST SUITE 3: Comandos');
console.log('─'.repeat(70));

// Test 3.1: ValidateOrderCommand - pedido válido
recordResult(assertThrows(
  () => new ValidateOrderCommand().execute({}),
  'ValidateOrderCommand rechaza pedido sin items'
));

// Test 3.2: ValidateOrderCommand - sin email
recordResult(assertThrows(
  () => new ValidateOrderCommand().execute({
    items: [{ name: 'Test', price: 10 }],
    customerInfo: {}
  }),
  'ValidateOrderCommand rechaza pedido sin email'
));

// Test 3.3: CalculateTotalCommand
const orderForCalc = {
  items: [
    { price: 50, quantity: 2 },
    { price: 30, quantity: 1 }
  ]
};
new CalculateTotalCommand().execute(orderForCalc);
recordResult(assert(
  orderForCalc.total === 130,
  'CalculateTotalCommand calcula total correctamente',
  `Esperado: 130, Obtenido: ${orderForCalc.total}`
));

// Test 3.4: ApplyTaxCommand
const orderForTax = { total: 100 };
new ApplyTaxCommand(0.16).execute(orderForTax);
recordResult(assert(
  Math.abs(orderForTax.total - 116) < 0.01,
  'ApplyTaxCommand aplica 16% de impuesto',
  `Esperado: 116, Obtenido: ${orderForTax.total}`
));

// Test 3.5: SaveOrderCommand genera ID
const orderForSave = {};
new SaveOrderCommand().execute(orderForSave);
recordResult(assert(
  orderForSave.id && orderForSave.id.startsWith('ORD-'),
  'SaveOrderCommand genera ID válido',
  `ID generado: ${orderForSave.id}`
));

// ========== PRUEBAS DEL PROCESADOR ==========
console.log('\n\n🧪 TEST SUITE 4: OrderProcessor');
console.log('─'.repeat(70));

// Test 4.1: Procesador sin comandos
const emptyProcessor = new OrderProcessor();
recordResult(assertThrows(
  () => emptyProcessor.processOrder({
    items: [{ name: 'Test', price: 100 }],
    customerInfo: { email: 'test@test.com' }
  }),
  'OrderProcessor sin comandos funciona (pero puede no hacer nada útil)'
) === false); // Debería NO lanzar error

// Test 4.2: Procesador con estrategia de descuento
const discountProcessor = new OrderProcessor();
discountProcessor.addCommand(new ValidateOrderCommand());
discountProcessor.addCommand(new CalculateTotalCommand());
discountProcessor.setDiscountStrategy(new PercentageDiscountStrategy(20));

const discountOrder = {
  items: [{ name: 'Item', price: 100, quantity: 1 }],
  customerInfo: { name: 'Test', email: 'test@test.com' }
};

const discountResult = discountProcessor.processOrder(discountOrder);
recordResult(assert(
  Math.abs(discountResult.total - 80) < 0.01,
  'OrderProcessor aplica estrategia de descuento',
  `Esperado: 80, Obtenido: ${discountResult.total}`
));

// Test 4.3: Múltiples comandos en secuencia
const fullProcessor = new OrderProcessor();
fullProcessor.addCommand(new ValidateOrderCommand());
fullProcessor.addCommand(new CalculateTotalCommand());
fullProcessor.addCommand(new ApplyTaxCommand(0.1));

const fullOrder = {
  items: [{ name: 'Item', price: 100, quantity: 2 }],
  customerInfo: { name: 'Test', email: 'test@test.com' }
};

const fullResult = fullProcessor.processOrder(fullOrder);
recordResult(assert(
  Math.abs(fullResult.total - 220) < 0.01, // 200 + 10% tax = 220
  'OrderProcessor ejecuta comandos en secuencia',
  `Esperado: 220, Obtenido: ${fullResult.total}`
));

// ========== PRUEBAS DE OBSERVERS ==========
console.log('\n\n🧪 TEST SUITE 5: Sistema Observer');
console.log('─'.repeat(70));

// Test 5.1: Observer recibe notificaciones
let notificationReceived = false;

class TestObserver {
  update(event) {
    if (event.type === 'order_processed') {
      notificationReceived = true;
    }
  }
}

const observerProcessor = new OrderProcessor();
observerProcessor.subscribe(new TestObserver());
observerProcessor.addCommand(new ValidateOrderCommand());
observerProcessor.addCommand(new CalculateTotalCommand());

observerProcessor.processOrder({
  items: [{ name: 'Item', price: 50, quantity: 1 }],
  customerInfo: { name: 'Test', email: 'test@test.com' }
});

recordResult(assert(
  notificationReceived === true,
  'Observer recibe notificación de order_processed',
  'Observer no fue notificado'
));

// Test 5.2: Múltiples observers
let observer1Called = false;
let observer2Called = false;

class Observer1 {
  update() { observer1Called = true; }
}

class Observer2 {
  update() { observer2Called = true; }
}

const multiObserverProcessor = new OrderProcessor();
multiObserverProcessor.subscribe(new Observer1());
multiObserverProcessor.subscribe(new Observer2());
multiObserverProcessor.addCommand(new ValidateOrderCommand());
multiObserverProcessor.addCommand(new CalculateTotalCommand());

multiObserverProcessor.processOrder({
  items: [{ name: 'Item', price: 50, quantity: 1 }],
  customerInfo: { name: 'Test', email: 'test@test.com' }
});

recordResult(assert(
  observer1Called && observer2Called,
  'Múltiples observers son notificados',
  `Observer1: ${observer1Called}, Observer2: ${observer2Called}`
));

// Test 5.3: Analytics tracker acumula correctamente
const analyticsProcessor = new OrderProcessor();
const analytics = new AnalyticsTracker();
analyticsProcessor.subscribe(analytics);
analyticsProcessor.addCommand(new ValidateOrderCommand());
analyticsProcessor.addCommand(new CalculateTotalCommand());

// Procesar 3 pedidos
for (let i = 0; i < 3; i++) {
  analyticsProcessor.processOrder({
    items: [{ name: 'Item', price: 100, quantity: 1 }],
    customerInfo: { name: 'Test', email: 'test@test.com' }
  });
}

const stats = analytics.getStats();
recordResult(assert(
  stats.orders === 3,
  'Analytics tracker cuenta pedidos correctamente',
  `Esperado: 3, Obtenido: ${stats.orders}`
));

// ========== PRUEBAS DE INTEGRACIÓN ==========
console.log('\n\n🧪 TEST SUITE 6: Integración Completa');
console.log('─'.repeat(70));

// Test 6.1: Flujo completo de pedido
const integrationProcessor = new OrderProcessor();
const integrationAnalytics = new AnalyticsTracker();
integrationProcessor.subscribe(integrationAnalytics);
integrationProcessor.subscribe(new OrderLogger());

integrationProcessor.setDiscountStrategy(new PercentageDiscountStrategy(10));
integrationProcessor.addCommand(new ValidateOrderCommand());
integrationProcessor.addCommand(new CalculateTotalCommand());
integrationProcessor.addCommand(new ApplyTaxCommand(0.15));
integrationProcessor.addCommand(new ApplyShippingCommand(new StandardShipping()));
integrationProcessor.addCommand(new SaveOrderCommand());

const integrationOrder = {
  items: [
    { name: 'Producto A', price: 100, quantity: 2 }, // 200
    { name: 'Producto B', price: 50, quantity: 1 }   // 50
  ], // Subtotal: 250
  customerInfo: { name: 'Cliente Test', email: 'cliente@test.com' }
};

const integrationResult = integrationProcessor.processOrder(integrationOrder);

// Verificaciones múltiples
const hasId = integrationResult.id && integrationResult.id.startsWith('ORD-');
const hasSubtotal = integrationResult.subtotal === 250;
const hasTax = integrationResult.tax > 0;
const hasShipping = integrationResult.shipping >= 0;
const hasDiscount = integrationResult.discount > 0;
const finalTotalValid = integrationResult.total > 0;

recordResult(assert(
  hasId && hasSubtotal && hasTax && hasShipping && hasDiscount && finalTotalValid,
  'Flujo completo de pedido funciona correctamente',
  `ID: ${hasId}, Subtotal: ${hasSubtotal}, Tax: ${hasTax}, Shipping: ${hasShipping}, Discount: ${hasDiscount}`
));

// Test 6.2: Manejo de errores en flujo completo
const errorProcessor = new OrderProcessor();
let errorCaught = false;

class ErrorObserver {
  update(event) {
    if (event.type === 'error') {
      errorCaught = true;
    }
  }
}

errorProcessor.subscribe(new ErrorObserver());
errorProcessor.addCommand(new ValidateOrderCommand());

try {
  errorProcessor.processOrder({
    items: [], // Pedido inválido
    customerInfo: { name: 'Test', email: 'test@test.com' }
  });
} catch (error) {
  // Error esperado
}

recordResult(assert(
  errorCaught === true,
  'Sistema notifica errores a observers',
  'Observer no fue notificado del error'
));

// ========== PRUEBAS DE RENDIMIENTO ==========
console.log('\n\n🧪 TEST SUITE 7: Rendimiento');
console.log('─'.repeat(70));

// Test 7.1: Procesamiento de múltiples pedidos
const perfProcessor = new OrderProcessor();
const perfAnalytics = new AnalyticsTracker();
perfProcessor.subscribe(perfAnalytics);
perfProcessor.addCommand(new ValidateOrderCommand());
perfProcessor.addCommand(new CalculateTotalCommand());
perfProcessor.addCommand(new SaveOrderCommand());

const startTime = Date.now();
const orderCount = 100;

for (let i = 0; i < orderCount; i++) {
  perfProcessor.processOrder({
    items: [{ name: `Item ${i}`, price: 10 + i, quantity: 1 }],
    customerInfo: { name: `Cliente ${i}`, email: `cliente${i}@test.com` }
  });
}

const endTime = Date.now();
const duration = endTime - startTime;
const ordersPerSecond = (orderCount / duration) * 1000;

console.log(`⏱️  Procesados ${orderCount} pedidos en ${duration}ms`);
console.log(`   Velocidad: ${ordersPerSecond.toFixed(2)} pedidos/segundo`);

recordResult(assert(
  perfAnalytics.getStats().orders === orderCount,
  `Sistema procesa ${orderCount} pedidos correctamente`,
  `Esperado: ${orderCount}, Obtenido: ${perfAnalytics.getStats().orders}`
));

recordResult(assert(
  duration < 5000, // Menos de 5 segundos
  'Rendimiento aceptable (<5s para 100 pedidos)',
  `Duración: ${duration}ms`
));

// ========== RESUMEN DE PRUEBAS ==========
console.log('\n\n' + '█'.repeat(70));
console.log('📊 RESUMEN DE PRUEBAS');
console.log('█'.repeat(70));

const totalTests = passedTests + failedTests;
const successRate = ((passedTests / totalTests) * 100).toFixed(2);

console.log(`\nTotal de pruebas ejecutadas: ${totalTests}`);
console.log(`✅ Pruebas exitosas: ${passedTests}`);
console.log(`❌ Pruebas fallidas: ${failedTests}`);
console.log(`📈 Tasa de éxito: ${successRate}%`);

if (failedTests === 0) {
  console.log('\n🎉 ¡TODAS LAS PRUEBAS PASARON!');
} else {
  console.log(`\n⚠️  ${failedTests} prueba(s) necesitan atención`);
}

console.log('\n' + '█'.repeat(70) + '\n');

// Exportar resultados para CI/CD
process.exit(failedTests > 0 ? 1 : 0);