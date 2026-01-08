# Sistema de Procesamiento de Pedidos

Sistema completo de procesamiento de pedidos implementando los patrones de diseño **Strategy**, **Command** y **Observer**.

## 🚀 Cómo ejecutar

### Opción 1: Desde la terminal integrada de VS Code

1. Abre VS Code
2. Abre la carpeta que contiene `order-processing-system.js`
3. Presiona `` Ctrl + ` `` para abrir la terminal integrada
4. Ejecuta:
```bash
node order-processing-system.js
```

### Opción 2: Usar Code Runner (extensión)

1. Instala la extensión "Code Runner" en VS Code
2. Abre `order-processing-system.js`
3. Click derecho → "Run Code" o presiona `Ctrl+Alt+N`

### Opción 3: Desde terminal externa

```bash
cd ruta/a/tu/carpeta
node order-processing-system.js
```

## 📋 Requisitos

- Node.js instalado (versión 12 o superior)
- Visual Studio Code (opcional)

## 🏗️ Arquitectura

### Patrones Implementados

#### 1. **Strategy Pattern** (Estrategias)

Permite cambiar dinámicamente el algoritmo de cálculo:

**Estrategias de Descuento:**
- `NoDiscountStrategy` - Sin descuento
- `PercentageDiscountStrategy` - Descuento porcentual
- `FixedAmountDiscountStrategy` - Descuento fijo en monto
- `BulkDiscountStrategy` - Descuento por volumen de compra
- `SeasonalDiscountStrategy` - Descuento temporal por fechas

**Estrategias de Envío:**
- `StandardShipping` - Envío estándar (gratis >$100)
- `ExpressShipping` - Envío express
- `InternationalShipping` - Envío internacional (15% del total)

#### 2. **Command Pattern** (Comandos)

Pipeline de procesamiento modular:

- `ValidateOrderCommand` - Valida pedido
- `CalculateTotalCommand` - Calcula subtotal
- `ApplyTaxCommand` - Aplica impuestos
- `ApplyShippingCommand` - Calcula envío
- `GenerateInvoiceCommand` - Genera factura
- `SaveOrderCommand` - Guarda pedido
- `UpdateInventoryCommand` - Actualiza inventario
- `SendConfirmationEmailCommand` - Envía confirmación

#### 3. **Observer Pattern** (Observadores)

Sistema de notificaciones:

- `OrderLogger` - Registra eventos
- `AnalyticsTracker` - Rastrea métricas
- `NotificationService` - Envía notificaciones

## 💡 Ejemplos de Uso

### Ejemplo Básico

```javascript
// Crear procesador
const processor = new OrderProcessor();

// Agregar observers
processor.subscribe(new OrderLogger());
processor.subscribe(new AnalyticsTracker());

// Configurar estrategia de descuento
processor.setDiscountStrategy(new PercentageDiscountStrategy(15));

// Configurar pipeline de comandos
processor.addCommand(new ValidateOrderCommand());
processor.addCommand(new CalculateTotalCommand());
processor.addCommand(new ApplyTaxCommand(0.16));
processor.addCommand(new SaveOrderCommand());

// Procesar pedido
const order = {
  customerInfo: {
    name: 'Juan Pérez',
    email: 'juan@email.com'
  },
  items: [
    { name: 'Producto A', price: 100, quantity: 2 }
  ]
};

const result = processor.processOrder(order);
processor.printOrderSummary(result);
```

### Cambiar Estrategia de Descuento

```javascript
// Descuento del 20% para 5+ items
processor.setDiscountStrategy(new BulkDiscountStrategy(5, 20));

// Descuento fijo de $50
processor.setDiscountStrategy(new FixedAmountDiscountStrategy(50));

// Sin descuento
processor.setDiscountStrategy(new NoDiscountStrategy());
```

### Personalizar Pipeline

```javascript
// Pipeline mínimo
processor.addCommand(new ValidateOrderCommand());
processor.addCommand(new CalculateTotalCommand());
processor.addCommand(new SaveOrderCommand());

// Pipeline completo con envío express
processor.addCommand(new ValidateOrderCommand());
processor.addCommand(new CalculateTotalCommand());
processor.addCommand(new ApplyTaxCommand(0.16));
processor.addCommand(new ApplyShippingCommand(new ExpressShipping()));
processor.addCommand(new GenerateInvoiceCommand());
processor.addCommand(new SaveOrderCommand());
processor.addCommand(new UpdateInventoryCommand());
processor.addCommand(new SendConfirmationEmailCommand());
```

## 🎨 Características

### ✅ Ventajas del Diseño

1. **Flexibilidad**: Cambiar estrategias sin modificar el código principal
2. **Extensibilidad**: Agregar nuevos comandos u observadores fácilmente
3. **Mantenibilidad**: Cada clase tiene una responsabilidad única
4. **Testabilidad**: Componentes desacoplados facilitan pruebas unitarias
5. **Reutilización**: Comandos y estrategias son reutilizables

### 🔧 Casos de Uso

- **E-commerce**: Procesamiento de pedidos online
- **Retail**: Sistemas de punto de venta
- **Marketplaces**: Gestión de pedidos multi-vendedor
- **B2B**: Procesamiento de órdenes corporativas
- **Suscripciones**: Procesamiento de pagos recurrentes

## 📊 Salida del Sistema

El sistema genera:

1. **Logs detallados** de cada paso del procesamiento
2. **Resumen del pedido** con desglose de costos
3. **Estadísticas** de pedidos procesados
4. **Notificaciones** de eventos importantes
5. **Manejo de errores** con mensajes descriptivos

## 🔄 Flujo de Procesamiento

```
1. Validar pedido
   ↓
2. Calcular subtotal
   ↓
3. Aplicar impuestos
   ↓
4. Calcular envío
   ↓
5. Aplicar descuento (Strategy)
   ↓
6. Generar factura
   ↓
7. Guardar pedido
   ↓
8. Actualizar inventario
   ↓
9. Enviar confirmación
   ↓
10. Notificar observers
```

## 🛠️ Extensión del Sistema

### Agregar Nueva Estrategia de Descuento

```javascript
class VIPDiscountStrategy extends DiscountStrategy {
  constructor(customerLevel) {
    super();
    this.discounts = {
      'bronze': 5,
      'silver': 10,
      'gold': 15,
      'platinum': 20
    };
    this.customerLevel = customerLevel;
  }

  apply(amount) {
    const percentage = this.discounts[this.customerLevel] || 0;
    return amount * (1 - percentage / 100);
  }

  getDescription() {
    return `Descuento VIP ${this.customerLevel}`;
  }
}
```

### Agregar Nuevo Comando

```javascript
class ApplyCouponCommand extends Command {
  constructor(couponCode, discountAmount) {
    super();
    this.couponCode = couponCode;
    this.discountAmount = discountAmount;
  }

  execute(order) {
    order.coupon = this.couponCode;
    order.total -= this.discountAmount;
    console.log(`✓ Cupón ${this.couponCode} aplicado: -$${this.discountAmount}`);
  }
}
```

### Agregar Nuevo Observer

```javascript
class InventoryAlertObserver {
  constructor(threshold = 5) {
    this.threshold = threshold;
  }

  update(event) {
    if (event.type === 'order_processed') {
      event.order.items.forEach(item => {
        // Simular chequeo de inventario
        const stock = Math.floor(Math.random() * 10);
        if (stock < this.threshold) {
          console.log(`⚠️ ALERTA: Stock bajo de ${item.name}: ${stock} unidades`);
        }
      });
    }
  }
}
```

## 📝 Licencia

MIT - Libre para uso educativo y comercial

## 👥 Autor

Sistema de ejemplo para demostración de patrones de diseño