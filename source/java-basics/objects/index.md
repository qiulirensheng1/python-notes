---
layout: page
title: Java 面试题 04 · Object 类与对象机制
date: 2026-12-29 00:00:00
description: 对象判等、哈希值、值传递与对象复制。本专题共 36 道面试题，附答案与代码示例。
java_topic: 4
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Object 在 Java 的类型体系中处于什么位置？数组和基本类型也属于 Object 吗？

**答** `Object` 是 Java 类层次的根。普通类没有写 `extends` 时直接继承它，数组也是对象，可以赋给 `Object` 变量。基本类型本身不是对象。`Object n = 1;` 能编译，是因为整数 1 被装箱成了 `Integer`。

## 02. Object 类里有哪些与对象身份、比较和复制有关的常用方法？

**答** 常用方法的职责如下。

| 方法 | 默认行为或用途 |
|------|----------------|
| `getClass()` | 获取实际运行类型对应的 `Class` 对象 |
| `toString()` | 返回对象的文本表示 |
| `equals(Object)` | 默认按对象身份判断相等 |
| `hashCode()` | 返回一个 `int` 类型的哈希值 |
| `clone()` | 在满足条件时按字段复制对象，访问级别为 `protected` |

## 03. 不重写 toString 时，打印出来的 `类名@一串字符` 是什么？

**答** `Object.toString()` 默认把 `getClass().getName()`、`"@"` 和 `Integer.toHexString(hashCode())` 拼起来。后面的十六进制文本来自 `hashCode()`，不能当成对象地址。重写 `hashCode()` 也会影响这个默认输出。

## 04. 只重写了 hashCode，没有重写 toString，下面代码输出什么？

```java
class Ticket {
    @Override public int hashCode() { return 42; }
}
Ticket ticket = new Ticket();
System.out.println(ticket.toString().endsWith("@2a"));
System.out.println(ticket.toString().startsWith(ticket.getClass().getName()));
```

**答** 依次输出 **true、true**。42 的十六进制表示是 `2a`。默认 `toString()` 会调用对象实际的 `hashCode()` 实现，名称部分取自运行时类名。

## 05. 业务对象重写 toString 时，为什么不建议把所有字段都拼进去？

**答** 输出应帮助定位对象，例如展示订单号、状态和创建时间。涉及隐私的字段需要省略或脱敏。双向关联的对象如果互相调用 `toString()`，还可能导致无限递归。一般只打印关联对象的编号。

## 06. `getClass()`、`类型.class` 和 `instanceof` 有什么区别？

**答** `getClass()` 返回对象实际所属的类。`类型.class` 直接表示指定类型对应的 `Class` 对象。`instanceof` 判断一个非空对象能否当作目标类型使用，允许子类和接口实现。对 `null` 调用 `getClass()` 会抛出空指针异常，而 `null instanceof Object` 为 `false`。

## 07. 两个对象属于同一个类，就代表它们相等吗？下面三行输出什么？

```java
class Ticket {}
Ticket first = new Ticket();
Ticket second = new Ticket();
Ticket alias = first;
System.out.println(first.getClass() == second.getClass());
System.out.println(first.equals(second));
System.out.println(first == alias);
```

**答** 依次输出 **true、false、true**。两个新对象属于同一个类，仍然有各自的身份。`Ticket` 没有重写 `equals`，沿用 `Object` 的引用比较。`alias` 复制了 `first` 持有的引用，指向同一个对象。

## 08. `==` 和 `equals` 各自适合回答什么问题？

**答** 两个引用之间的 `==` 判断它们是否指向同一个对象，或是否都为 `null`。`equals` 可以由类定义逻辑相等的标准。例如两个独立创建的坐标对象，只要横纵坐标相同就可以视为同一点。基本数值类型用 `==` 比较转换后的数值。

## 09. 实现 equals 时必须满足哪些约定？

**答** 对于非空引用，`equals` 应满足以下约定。

| 约定 | 含义 |
|------|------|
| 自反性 | `x.equals(x)` 为 `true` |
| 对称性 | `x.equals(y)` 和 `y.equals(x)` 的结果相同 |
| 传递性 | 如果 x 等于 y、y 等于 z，那么 x 等于 z |
| 一致性 | 参与比较的信息不变时，重复比较结果一致 |
| 与空引用比较 | `x.equals(null)` 为 `false` |

## 10. 为什么把方法写成 `equals(Ticket other)`，结果可能随变量类型变化？

```java
class Ticket {
    int id;
    Ticket(int id) { this.id = id; }
    public boolean equals(Ticket other) {
        return other != null && id == other.id;
    }
}
Ticket a = new Ticket(7);
Ticket b = new Ticket(7);
Object value = b;
System.out.println(a.equals(b));
System.out.println(a.equals(value));
```

**答** 依次输出 **true、false**。`equals(Ticket)` 是重载，第二次调用按照参数的声明类型选中了 `equals(Object)`，仍按对象身份比较。正确签名是 `@Override public boolean equals(Object other)`，注解能帮助编译器发现误写。

## 11. 父类用 instanceof 判等，子类增加一个字段参与比较，会有什么问题？

**答** 假设普通坐标只比较横纵坐标，彩色坐标还要求颜色相同。普通坐标可能认为自己等于彩色坐标，反过来却不相等，破坏对称性。若不同类型确实遵循不同的判等规则，可以统一要求运行类型相同，或让彩色坐标组合一个坐标对象。

## 12. 为什么重写 equals 必须同时考虑 hashCode？反过来成立吗？

**答** 当 `a.equals(b)` 为 `true` 时，两者的 `hashCode()` 必须相同。若只改 `equals`，两个内容相等的对象仍可能返回不同的哈希值。反过来，哈希值相同只说明它们可能相等，仍需按 `equals` 确认。

## 13. hashCode 是对象的唯一编号吗？能用它当数据库主键吗？

**答** 不能。`hashCode` 只有 32 位，不同对象可能产生相同结果。它也不保证跨程序运行保持一致。需要稳定标识一笔业务时应选择持久化业务编号，或使用专门的标识生成规则。

## 14. 重写了 hashCode 后，如何获取按对象身份计算的哈希值？

**答** 可以调用 `System.identityHashCode(obj)`。即使对象重写了 `hashCode()`，它仍按默认的对象身份规则计算。不同对象也可能得到相同结果。需要判断两个变量是否引用同一对象时，直接使用 `==`。

## 15. `Objects.equals(a, b)` 为什么能处理 null？两个 null 比较是什么结果？

**答** 其判断逻辑等价于 `a == b || (a != null && a.equals(b))`。两者都为 `null` 时第一步就返回 `true`。只有一方为空时，按 `equals` 的约定返回 `false`。如果业务要求双方都有值，还要增加非空条件。

## 16. `Objects.hash(x)` 与 `Objects.hashCode(x)` 返回值一定相同吗？

```java
Integer x = 7;
System.out.println(java.util.Objects.hashCode(x));
System.out.println(java.util.Objects.hash(x));
System.out.println(java.util.Objects.hashCode(null));
```

**答** 依次输出 **7、38、0**。`hashCode(x)` 在对象非空时直接调用它的哈希方法。`hash(x)` 把单个参数作为一个元素参与数组哈希，初始值为 1，计算出 `31 × 1 + 7`。多个字段一起计算时可以用 `Objects.hash(a, b)`。

## 17. 对象含有数组字段时，直接调用数组的 equals 和 hashCode 合适吗？

```java
int[] first = {1, 2};
int[] second = {1, 2};
System.out.println(first.equals(second));
System.out.println(java.util.Arrays.equals(first, second));
System.out.println(java.util.Arrays.hashCode(first) == java.util.Arrays.hashCode(second));
```

**答** 依次输出 **false、true、true**。数组默认按身份比较。若业务要求按元素判等，一维数组可配套使用 `Arrays.equals` 和 `Arrays.hashCode`，嵌套数组可以配套使用 `Arrays.deepEquals` 和 `Arrays.deepHashCode`。

## 18. 同一个订单号在不同租户下可以重复，怎样设计订单标识的 equals 和 hashCode？

**答** 可以为订单标识定义不可变的 `OrderKey`，用 `tenantId` 和 `orderNo` 共同定义相等。`equals` 先检查是否同一引用，再检查类型，最后比较这两个字段。`hashCode` 使用相同字段计算，例如 `Objects.hash(tenantId, orderNo)`。金额、状态等会变化的字段不参与标识比较。

## 19. 两个新建订单的数据库 ID 都是 null，能否直接按 ID 判定相等？

**答** 通常不能。`Objects.equals(null, null)` 为 `true`，会误把两笔未保存的订单当成同一笔。可以在创建时就分配稳定的业务标识。如果必须使用数据库 ID，先判断是否同一对象，再要求两个 ID 都有效，并考虑保存前后相等性发生变化的影响。

## 20. Java 是值传递还是引用传递？为什么在方法内修改对象，方法外也能看到？

**答** Java 只有值传递。传入基本类型时复制数值，传入对象时复制引用值。两个引用可以同时指向同一个对象，通过形参修改该对象的字段，调用方就能看到变化。给形参重新赋值只改变形参本身。

## 21. 修改参数、修改字段和重新给参数赋值有什么区别？下面输出什么？

```java
class Demo {
    static class Box { int value = 1; }
    static void change(int n, Box box) {
        n = 100;
        box.value = 2;
        box = new Box();
        box.value = 3;
    }
    public static void main(String[] args) {
        int n = 1;
        Box first = new Box();
        change(n, first);
        System.out.println(n);
        System.out.println(first.value);
    }
}
```

**答** 依次输出 **1、2**。给 `n` 赋值只改了局部副本。第一次写 `box.value` 操作了调用方的对象。后来 `box` 改为指向另一个对象，最后一次写入不会影响 `first`。

## 22. 在 `swap(Object a, Object b)` 里面交换两个形参，为什么调用方的变量没交换？

**答** 方法内部交换的是两份引用副本。原来存放在调用方变量中的引用值没有改变。如果目标是交换两个数组元素，可以传入数组和两个下标，再直接修改同一数组中的两个位置。

## 23. 对象赋值、浅拷贝和深拷贝有什么区别？

**答** 区别在于是否新建外层对象，以及其中可变数据是否还会被双方共同修改。

| 操作 | 外层对象 | 内部可变对象 |
|------|----------|--------------|
| `b = a` | 使用同一个对象 | 共同使用 |
| 浅拷贝 | 创建新的外层对象 | 引用字段仍然指向原来的对象 |
| 深拷贝 | 创建新的外层对象 | 按复制需求独立复制可变状态 |

不可变对象可以安全复用，深拷贝也没有必要把每个字符串都重新创建一遍。

## 24. `Object.clone()` 默认会复制什么？会重新调用构造器吗？

**答** 在满足克隆条件时，它创建与原对象运行类型相同的实例，按字段复制当前值。基本类型字段复制数值，引用字段复制引用。这个过程不会重新执行普通构造器或实例字段初始化器，因此默认结果是浅拷贝。

## 25. Cloneable 接口里为什么没有 clone 方法？没有实现它会怎样？

**答** `Cloneable` 是标记接口，表示对象允许 `Object.clone()` 执行按字段复制。克隆方法声明在 `Object` 中。普通对象没有实现该标记却调用到 `Object.clone()`，会抛出 `CloneNotSupportedException`。仅实现接口不会自动得到公开的 `clone()` 方法。

## 26. 为什么实现 Cloneable 后，在类外仍可能无法调用 clone？

**答** `Object.clone()` 的访问级别是 `protected`，实现标记接口不会改变方法的可见性。如果类希望向外提供克隆能力，可以把重写方法声明为 `public`，返回更具体的类型，并处理或声明 `CloneNotSupportedException`。

## 27. 调用 `super.clone()` 后，修改副本里的字段会影响原对象吗？

```java
class Draft implements Cloneable {
    int version = 1;
    int[] scores = {80};
    @Override public Draft clone() throws CloneNotSupportedException {
        return (Draft) super.clone();
    }
}
Draft a = new Draft();
Draft b = a.clone();
b.version = 2;
b.scores[0] = 95;
System.out.println(a == b);
System.out.println(a.version);
System.out.println(a.scores[0]);
```

**答** 依次输出 **false、1、95**。两个对象分别保存自己的 `version`，但 `scores` 仍然指向同一数组。需要隔离修改时，克隆后还要为副本创建独立的分数数组。

## 28. 数组可以直接调用 clone 吗？二维数组克隆后哪些部分仍然共享？

```java
int[][] a = {{1}, {2}};
int[][] b = a.clone();
b[0][0] = 9;
b[1] = new int[]{8};
System.out.println(a[0][0]);
System.out.println(a[1][0]);
System.out.println(a[1] == b[1]);
```

**答** 依次输出 **9、2、false**。数组可以直接调用公开的 `clone()`。这里只复制了外层数组，第一行的元素写入发生在共享的内层数组上。替换 `b[1]` 则只改变副本保存的引用。

## 29. 为什么有些业务对象更适合使用拷贝构造器或静态复制工厂？

**答** 拷贝构造器可以逐个说明哪些字段应复制、哪些需要重新生成。比如复制订单草稿时保留商品信息，复制可变的收货地址，重新分配订单号。静态工厂还可以通过 `copyForRetry`、`copyAsDraft` 等名字区分业务意图。

## 30. 深拷贝时遇到循环引用或多个字段指向同一个对象，会有什么问题？

**答** 不加判断地递归复制，遇到父子对象互相引用时可能无限递归。共享对象也可能被复制多份，导致原本相同的两个引用分离。若需要保留原图关系，就应按原对象的身份记录对应副本，先登记，再递归复制关联对象，重复遇到时直接复用已建副本。

## 31. 为什么只把所有字段都声明为 private final，还不能保证一个类不可变？

**答** `final` 限制字段重新赋值，无法阻止通过引用修改数组或其他可变对象。如果构造器直接保存外部数组，调用方仍能从外部修改它。设计不可变类还应控制继承、完整初始化所有状态，并避免泄露内部可变引用。

## 32. 什么是防御性拷贝？为什么构造器和 getter 可能都要拷贝？

```java
final class Report {
    private final int[] scores;
    Report(int[] scores) { this.scores = scores.clone(); }
    int[] scores() { return scores.clone(); }
}
int[] input = {90};
Report report = new Report(input);
input[0] = 0;
int[] output = report.scores();
output[0] = 1;
System.out.println(report.scores()[0]);
```

**答** 输出 **90**。构造器的拷贝阻断了外部输入数组对内部状态的影响。返回数据时再次拷贝，避免调用方通过返回值反向修改对象。这里的元素是 `int`，复制一层数组就足够。

## 33. 不可变对象中有 Date 字段，怎样避免调用方修改日期？

**答** `java.util.Date` 可以通过 `setTime` 改变内容。若只需保存毫秒时间，可在构造时保存 `date.getTime()`，读取时用 `new Date(millis)` 返回新对象。也可以直接使用不可变的 `Instant`，按需要转换为调用方要求的格式。

## 34. 每次读取数据都复制一个大数组，怎样减少开销又保留封装？

**答** 可以只提供 `size()`、`scoreAt(index)`、`total()` 等必要操作。调用方只需要单个分数时直接返回基本类型，确实要整份快照时再复制数组。元素若是可变对象，逐个读取时仍要防止返回内部可修改的引用。

## 35. 什么情况下可以安全共享对象，什么情况下一定要复制？

**答** 先看对象是否可变，再看接收方是否有权改变这份状态。`String` 和 `Instant` 可以直接共享。两个编辑任务各自需要独立草稿时，草稿中的可变内容应分别复制。如果双方刻意共同编辑同一份数据，直接共享引用才符合业务要求。

## 36. 怎样验证一个自定义值对象的判等和复制行为正确？

**答** 先用同一对象、两个同值对象、不同值对象、其他类型和 `null` 验证判等。再准备三个同值对象检查对称性、传递性以及相等对象的哈希值。对副本分别修改外层字段和嵌套可变对象，确认原对象符合预期。还应测试构造时传入的数据和读取时返回的数据能否改坏内部状态。

---

[← 面向对象与多态](../polymorphism/)　·　[Java 总目录](../)　·　[Java 关键字与执行顺序 →](../keywords/)
