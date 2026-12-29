---
layout: page
title: Java 面试题 03 · 面向对象与多态
date: 2026-12-29 00:00:00
description: 重载与重写、抽象类、接口与多态调用。本专题共 36 道面试题，附答案与代码示例。
java_topic: 3
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. 面向对象的封装、继承、多态分别解决什么问题？

**答** 以支付为例，三者关注的问题不同。

| 特性 | 解决的问题 | 示例 |
|------|------------|------|
| 封装 | 谁负责维护数据和规则 | 订单自己检查状态，禁止重复支付 |
| 继承 | 哪些对象之间存在稳定的父子类型关系 | 多种支付异常继承同一个业务异常类 |
| 多态 | 如何让相同调用产生不同的业务行为 | 调用 `pay()` 时由具体支付方式完成扣款 |

## 02. 类、对象和引用有什么区别？声明一个变量就会创建对象吗？

**答** 类描述一类对象的状态与行为，对象是类的实例，引用用来指向对象。`Order order;` 只声明变量。执行 `order = new Order();` 时才创建订单对象，并把引用赋给变量。多个变量可以引用同一个对象。

## 03. 把所有字段设成 private，再提供 getter 和 setter，就算封装好了吗？

**答** 还要看调用方能不能绕过业务规则。例如允许调用 `setBalance(-100)` 就可能破坏余额约束。只提供 `deposit(amount)`、`withdraw(amount)` 等操作，在对象内部检查金额和余额，调用方就无须重复实现同一套规则。

## 04. 抽象和封装有什么区别？

**答** 抽象挑出调用方真正关心的能力，例如 `Notifier.send(message)`。封装让实现类自行维护模板、渠道参数和发送流程。前者决定对外暴露哪些操作，后者决定哪些细节留在对象内部。

## 05. Java 为什么只允许类直接继承一个父类，却可以实现多个接口？

**答** 单一父类让实例状态、构造顺序和继承来的具体实现只有一条直接来源。接口可以从不同角度定义能力，不携带每个对象独有的实例字段。多个接口提供冲突的默认方法时，Java 有明确的冲突处理规则。

## 06. 子类继承了父类的所有成员吗？父类的 private 字段还存在吗？

**答** 构造器和 `private` 成员不被继承，包访问权限的成员还受包边界限制。子类对象中仍保留父类定义的私有状态。父类自己的方法可以读写这些字段，子类可以通过父类提供的可访问方法间接操作它们。

## 07. Java 中的多态需要什么条件？是否一定要用父类变量接收子类对象？

**答** 典型用法是让多个实现遵守同一父类型的约定，并通过可重写的实例方法调用具体实现。父类或接口类型的变量便于替换实现，但它并非动态分派的必要条件。即使声明类型是具体类，只要实际对象属于更具体的子类，仍可能调用子类的重写方法。

## 08. 向上转型后哪些方法能调用？以下代码输出什么？

```java
class Animal {
    String sound() { return "animal"; }
}
class Cat extends Animal {
    @Override String sound() { return "meow"; }
    String climb() { return "tree"; }
}
Animal pet = new Cat();
System.out.println(pet.sound());
System.out.println(((Cat) pet).climb());
```

**答** 依次输出 **meow、tree**。编译器根据 `Animal` 检查 `sound()`，运行时执行 `Cat` 的实现。`Animal` 没有声明 `climb()`，直接写 `pet.climb()` 不能通过编译。这里确认对象是猫后，转回 `Cat` 类型才可以调用。

## 09. 向下转型会创建新对象吗？什么情况下会抛出 ClassCastException？

**答** 转型只改变表达式被当作哪种类型使用，不复制对象。即使编译器允许从 `Animal` 转为 `Cat`，若实际对象是 `Dog`，运行时仍会抛出 `ClassCastException`。无法保证类型时，先用 `pet instanceof Cat` 判断。

## 10. null 可以强制转换为子类类型吗？以下三行分别输出什么？

```java
Object value = null;
String text = (String) value;
System.out.println(value instanceof String);
System.out.println(text == null);
System.out.println(value == text);
```

**答** 依次输出 **false、true、true**。`null` 不属于任何类的实例。将空引用转换为另一种引用类型仍得到 `null`，直到通过它访问实例成员才会发生空指针异常。

## 11. 方法重载和重写有什么区别？

**答** 重载决定编译器选中哪个方法签名，重写决定运行时执行这个签名的哪个实例方法实现。

| 比较项 | 重载 Overload | 重写 Override |
|--------|---------------|---------------|
| 方法关系 | 同名，参数列表不同 | 子类重新实现父类型的实例方法 |
| 返回类型 | 不能单靠返回类型区分 | 引用类型可以收窄 |
| 访问权限 | 分别声明 | 不得缩小父方法的访问权限 |
| 受检异常 | 分别声明 | 不能超出父方法允许的范围 |

## 12. 只改返回值、参数名或 throws 列表能构成重载吗？

**答** 都不能。两个普通方法要构成重载，可以改变形参的个数、类型或类型排列顺序。`int parse(String s)` 和 `long parse(String input)` 的参数列表相同，会冲突。把 `int[]` 改写成 `int...` 也不能单独构成重载。

## 13. 传入 null 时，编译器会优先调用哪个重载？

**答** 若只有 `f(Object)` 和 `f(String)`，`f(null)` 会选更具体的 `f(String)`。若只有 `f(String)` 和 `f(Integer)`，两种引用类型互不包含，调用存在歧义。用 `f((String) null)` 可以明确选择。

## 14. 重载为什么看参数的声明类型？下面两次传入同一个对象，输出相同吗？

```java
class Printer {
    String show(Object value) { return "object"; }
    String show(String value) { return "string"; }
}
Printer printer = new Printer();
String name = "Java";
Object alias = name;
System.out.println(printer.show(name));
System.out.println(printer.show(alias));
```

**答** 依次输出 **string、object**。两次调用的实参表达式类型分别为 `String` 和 `Object`。编译器已经选定不同的重载，运行时不会因为 `alias` 实际指向字符串就改选另一个重载。

## 15. 重载同时涉及基本类型拓宽、自动装箱和可变参数时，先考虑哪种？

**答** 编译器先尝试不依赖装拆箱的固定参数匹配，再允许装拆箱，最后尝试可变参数调用。同一阶段有多个候选时仍要找出最具体的方法。例如同时存在 `f(long)`、`f(Integer)`、`f(int...)` 时，`f(1)` 选择 `f(long)`，`f(1, 2)` 才用可变参数。

## 16. 同一段代码中既有重载又有重写，应该先判断哪一个？

```java
class Parent {
    String run(Object x) { return "parent"; }
}
class Child extends Parent {
    @Override String run(Object x) { return "child-object"; }
    String run(String x) { return "child-string"; }
}
Child child = new Child();
Parent parent = child;
System.out.println(parent.run("x"));
System.out.println(child.run("x"));
System.out.println(child.run((Object) "x"));
```

**答** 依次输出 **child-object、child-string、child-object**。先根据接收者和实参的编译期类型确定签名，再根据接收者的实际类型选择重写实现。第一行从 `Parent` 中只能找到 `run(Object)`，随后调用 `Child` 对它的重写。

## 17. 子类把父方法的参数类型收窄，算重写吗？为什么建议加 `@Override`？

**答** 若父类声明 `handle(Object)`，子类写 `handle(String)`，这是新增重载。父类型的调用方仍可能传入任意对象，子类不能擅自缩小可接受的参数范围。加上 `@Override` 后编译器会检查是否真的重写了父类型方法，能提前发现签名写错的问题。

## 18. 什么是协变返回类型？父方法返回 Number，子方法能返回 Integer 吗？

**答** 可以。子类重写方法时，允许把引用返回类型改为原类型的子类型。`Integer` 能用于所有要求 `Number` 的位置，因此符合约定。基本类型返回值不能这样变更，父方法返回 `int` 时，子方法不能改成 `long` 或 `Integer`。

## 19. 重写时为什么不能缩小访问权限，也不能扩大受检异常范围？

**答** 父类型的调用方已经按原方法的可见性和异常约定写好了代码。父方法是 `public`，重写方法也必须是 `public`。父方法声明 `throws IOException` 时，子方法可以不声明，也可以声明 `FileNotFoundException`，但不能改成更宽的 `Exception`。

## 20. 成员变量也会发生动态分派吗？以下三行分别输出什么？

```java
class Base {
    int score = 10;
    int read() { return score; }
}
class Student extends Base {
    int score = 20;
}
Student student = new Student();
Base base = student;
System.out.println(base.score);
System.out.println(student.score);
System.out.println(student.read());
```

**答** 依次输出 **10、20、10**。两个同名字段分别存在。字段访问取决于表达式的编译期类型。`read()` 定义在 `Base` 中，其中的 `score` 绑定到 `Base.score`，子类没有重写这个方法。

## 21. 静态方法能被重写吗？下面两个调用为什么得到不同结果？

```java
class Demo {
    static class Base {
        static String label() { return "base"; }
    }
    static class Child extends Base {
        static String label() { return "child"; }
    }
    public static void main(String[] args) {
        Base value = new Child();
        System.out.println(value.label());
        System.out.println(Child.label());
    }
}
```

**答** 依次输出 **base、child**。静态方法发生隐藏，方法选择取决于编译期类型。第一行按照 `Base` 解析。实际代码建议直接写 `Base.label()`，避免读者误认为会发生实例方法的动态分派。

## 22. 父类的 private 方法能被子类重写吗？下面会调用谁的方法？

```java
class Base {
    private String name() { return "base"; }
    String describe() { return name(); }
}
class Child extends Base {
    String name() { return "child"; }
}
Child child = new Child();
System.out.println(child.describe());
System.out.println(child.name());
```

**答** 依次输出 **base、child**。`Base.name()` 是私有方法，子类的同名方法独立存在。`Base.describe()` 中的调用固定指向父类自己的私有方法。

## 23. `this`、`super` 和把 `this` 强转成父类有什么区别？

**答** `this` 代表当前对象。`super.method()` 可以直接调用父类提供的实现。`((Parent) this).method()` 只改变表达式的静态类型，对可重写的实例方法仍可能调用当前子类的实现。若在重写方法内这样调用自己，可能造成无限递归。

## 24. 构造器能被继承、重载或重写吗？父类没有无参构造器时怎么办？

**答** 构造器可以重载，不会被继承，也不能被重写。在 JDK 8 中，构造器未显式调用 `this(...)` 或 `super(...)` 时，编译器会补上 `super()`。若父类没有可访问的无参构造器，子类就要通过构造器调用链显式选中可访问的父类构造器。

## 25. 在父类构造器中调用可重写方法有什么风险？

```java
class Base {
    Base() { System.out.println(limit()); }
    int limit() { return -1; }
}
class Quota extends Base {
    int max = 100;
    @Override int limit() { return max; }
}
Quota quota = new Quota();
System.out.println(quota.limit());
```

**答** 依次输出 **0、100**。父类构造器执行时已能调用子类实现，但子类字段 `max` 尚未执行显式初始化，读到默认值 0。需要的配置可以通过构造参数传给父类，避免依赖尚未初始化的子类状态。

## 26. 抽象类和接口有什么区别？项目中如何选择？

**答** 需要为一组相关对象统一保存状态、约束构造过程或复用算法骨架时，可以选抽象类。不同类型只需要提供相同能力时，可以选接口。

| 比较项 | 抽象类 | 接口（JDK 8） |
|--------|--------|---------------|
| 状态 | 能声明实例字段 | 字段隐含 `public static final` |
| 构造器 | 可以有 | 没有 |
| 方法 | 抽象方法和有实现的方法 | 抽象方法、默认方法、静态方法 |
| 继承关系 | 一个类只能直接继承一个类 | 一个类能实现多个接口，接口能继承多个接口 |

## 27. 抽象类能没有抽象方法吗？既然不能直接实例化，构造器有什么用？

**答** 可以没有抽象方法。声明为 `abstract` 可以限制调用者直接创建该基类的对象。创建具体子类时仍会执行抽象父类的构造器，用于校验参数、设置通用字段。具体类必须实现所有尚未实现的抽象方法。

## 28. 接口为什么允许定义 default 方法？给已有接口新增默认方法是否一定兼容？

**答** 默认方法能为已有实现提供通用行为，例如为输出接口增加一个基于原有输出操作实现的换行方法。多数实现不必立即修改。但若一个类同时从两个无关接口获得同签名的默认方法，仍可能出现冲突，需要显式处理。

## 29. 一个类同时实现两个接口时，默认方法的优先级如何判断？

**答** 先看类及其父类是否已提供匹配的实例方法。类层次中的具体实现优先。只在接口之间比较时，子接口的重写优先于父接口。两个无继承关系的接口都提供同签名默认方法时，实现类要主动解决冲突。

## 30. 两个无关接口都有同名默认方法，怎样在重写时分别复用它们？

```java
class Demo {
    interface Left {
        default String tag() { return "L"; }
    }
    interface Right {
        default String tag() { return "R"; }
    }
    static class Both implements Left, Right {
        @Override public String tag() {
            return Left.super.tag() + Right.super.tag();
        }
    }
    public static void main(String[] args) {
        System.out.println(new Both().tag());
    }
}
```

**答** 输出 **LR**。`Both` 主动重写 `tag()`，再用 `接口名.super.方法名()` 指明要调用哪个直接父接口的默认实现。也可以按业务需要只调用其中一个接口的实现。

## 31. 接口的静态方法能通过实现类调用吗？与默认方法有什么区别？

**答** 接口的静态方法属于接口本身，不会被实现类或子接口继承，应通过声明它的接口名调用。默认方法是实例方法，可以由实现类继承和重写，并通过对象调用。

## 32. 一个接口能否为 `toString()` 或 `equals(Object)` 提供默认实现？

**答** 不能。接口不能用默认方法覆盖 `Object` 的这些公开实例方法。接口可以重新声明相应的抽象方法并说明业务约定，具体实现由类提供。多个实现类确实需要同一段逻辑时，可以提取辅助方法或抽象基类。

## 33. 继承和组合怎么选？为什么订单服务通常把通知器作为字段？

**答** 继承表达能够替代父类型的关系。组合表达一个对象借助另一个对象完成工作。订单服务需要通知能力，可以持有 `Notifier` 接口的引用，并在构造时接收短信或邮件实现。这样更换渠道无须改变订单服务的继承关系。

## 34. 什么是里氏替换原则？方法签名一致就能保证满足它吗？

**答** 父类型能正确完成的调用，换成子类型也应满足原有约定。比如父类型承诺余额充足即可取款，子类却额外要求账户必须满一年，原有调用方就可能失败。即使签名一致，这种更严格的前置条件仍可能破坏可替换性。

## 35. 模板方法模式和策略模式如何利用多态？怎么选择？

**答** 模板方法把固定步骤放在父类中，把个别步骤留给子类重写，例如固定“读取、校验、写入”流程。策略模式把可替换的算法封装成独立对象，例如按订单选择不同计价策略。流程骨架稳定时适合前者，需要运行时切换算法时适合后者。

## 36. 新增一种支付渠道就要修改多处 `if...else`，如何用多态减少改动？

**答** 定义 `Payment.pay(order)`，让各渠道实现自己的支付和结果转换逻辑。由一个明确的入口根据渠道选择实现，订单服务只依赖 `Payment`。新增渠道时重点补充新实现和选择规则，通用的订单校验与状态更新仍保留在订单服务中。

---

[← String 字符串](../strings/)　·　[Java 总目录](../)　·　[Object 类与对象机制 →](../objects/)
