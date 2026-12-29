---
layout: page
title: Java 面试题 05 · Java 关键字与执行顺序
date: 2026-12-29 00:00:00
description: 访问权限、初始化顺序、运算符与流程控制。本专题共 36 道面试题，附答案与代码示例。
java_topic: 5
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. Java 有哪四种访问权限？各自的可见范围是什么？

**答** 下表以可访问的普通顶层类为例，比较成员的四种访问权限。嵌套类有一条补充规则，同一顶层类内的嵌套类与外部类可以访问彼此的私有成员。

| 访问权限 | 本类 | 同包其他类 | 跨包子类 | 跨包无关类 |
|----------|------|------------|----------|------------|
| `private` | 可以 | 不可以 | 不可以 | 不可以 |
| 不写修饰符 | 可以 | 可以 | 不可以 | 不可以 |
| `protected` | 可以 | 可以 | 有条件 | 不可以 |
| `public` | 可以 | 可以 | 可以 | 可以 |

## 02. 不写访问修饰符时可以写成 default 吗？顶层类能使用哪些访问权限？

**答** 包访问权限通过省略修饰符表示，不能写成 `default class Order`。顶层类只能声明为 `public` 或使用包访问权限。成员类还可以使用 `private` 和 `protected`。接口中的 `default` 是声明默认方法的关键字。

## 03. 跨包子类能通过任意父类对象访问 protected 字段吗？

**答** 不能。假设 `Child` 在另一个包中继承 `Parent`，父类有 `protected int count`。在 `Child` 的实例方法中可用 `this.count`、`super.count`，也可通过声明类型为 `Child` 或其子类的对象访问。仅有 `Parent p` 时，直接写 `p.count` 不合法，即使它实际引用 `Child` 对象。

## 04. private 字段只能由当前对象自己读取吗？同类的另一个实例可以读吗？

```java
class Wallet {
    private int balance;
    Wallet(int balance) { this.balance = balance; }
    int difference(Wallet other) { return balance - other.balance; }
}
Wallet a = new Wallet(30);
Wallet b = new Wallet(12);
System.out.println(a.difference(b));
```

**答** 输出 **18**。访问控制检查的是访问代码所在的类。`difference` 写在 `Wallet` 内，允许直接访问另一个 `Wallet` 实例的私有字段。

## 05. Java 的子包会自动获得父包的访问权限吗？`import` 能改变权限吗？

**答** 不会。`shop.order` 和 `shop.order.detail` 是不同的包，子包不能直接访问父包中使用包访问权限的成员。`import` 只简化名称书写，不能绕过访问限制。`import shop.order.*;` 也不会导入其子包中的类。

## 06. static 字段和实例字段有什么区别？创建两个对象后下面输出什么？

```java
class Demo {
    static int total;
    int own;
    void add() { total++; own++; }
    public static void main(String[] args) {
        Demo a = new Demo();
        Demo b = new Demo();
        a.add();
        a.add();
        b.add();
        System.out.println(Demo.total);
        System.out.println(a.own);
        System.out.println(b.own);
    }
}
```

**答** 依次输出 **3、2、1**。两个实例共用同一个类的 `total` 字段，各自保留独立的 `own` 字段。共享计数和单个对象的计数适合用不同的字段表示。

## 07. 静态方法为什么不能直接访问实例字段？能通过参数访问吗？

**答** 静态方法没有隐含的当前对象，因此不能直接使用 `this`、`super` 或无接收者的实例成员。只要提供具体对象并满足访问权限，就能通过它访问实例成员。例如 `static int read(Account a) { return a.balance; }` 中的接收者是 `a`。

## 08. 通过值为 null 的引用调用静态方法，一定会抛出空指针异常吗？

```java
class Demo {
    static String title() { return "Java"; }
    public static void main(String[] args) {
        Demo entry = null;
        System.out.println(entry.title());
    }
}
```

**答** 输出 **Java**。静态方法由编译期类型确定，这里无需解引用 `entry`。若点号左侧是一个方法调用，仍然会执行该调用并保留它的副作用。实际开发建议直接使用 `Demo.title()`。

## 09. final 修饰类、方法、变量时分别限制什么？

**答** `final` 类不能被继承。`final` 实例方法不能被重写，但可以存在同名重载。`final` 变量只能赋值一次。对于引用变量，这条限制约束保存的引用，引用对象能否修改仍取决于对象本身。

## 10. final 实例字段和静态字段可以在哪里完成初始化？

**答** 实例 `final` 字段可以在声明处、实例初始化块或构造器中赋值，所有能正常结束的构造路径都必须保证它恰好被赋值一次。`static final` 字段可以在声明处或静态初始化块中赋值。未初始化的 `final` 字段不能留给普通方法稍后补写。

## 11. `static final` 一定代表编译期常量吗？

**答** 不一定。编译期常量变量需要是 `final` 的基本类型或 `String`，并且用常量表达式初始化。`static final int A = 2 * 3;` 满足条件，`static final Integer B = 6;` 和 `static final int C = read();` 都不满足。局部 `final int n = 6;` 也可以是常量变量。

## 12. 什么是 effectively final？Lambda 捕获了数组，为什么还能修改数组元素？

**答** 一个没有显式声明 `final` 的局部变量或参数，初始化后不再被重新赋值，就可能满足“事实上不可重新赋值”的条件。Lambda 和局部类可以捕获它。执行 `scores[0]++` 改的是数组元素，执行 `scores = new int[3]` 才改变变量保存的引用。

## 13. abstract 为什么不能和 final 同时修饰类或方法？抽象类中能有 final 方法吗？

**答** 抽象类需要通过具体子类完成实例化，`final` 类又禁止继承。抽象方法要求子类给出实现，`final` 方法却禁止重写。两种修饰符不能同时用在同一类或同一方法上。抽象类中可以定义有实现的 `final` 方法来固定流程。

## 14. transient 和 static 字段在默认对象序列化中有什么区别？

**答** `transient` 可以标明某个实例字段不参与默认序列化，例如可重新计算的缓存。`static` 字段属于类，本来就不在对象的默认序列化数据中。自定义写入逻辑仍可显式写出这些值，`transient` 本身不提供数据加密。

## 15. `this(...)` 和 `super(...)` 有什么区别？能在同一个构造器里同时显式调用吗？

**答** `this(...)` 调用本类的另一个构造器，`super(...)` 调用直接父类的构造器。在 JDK 8 中，显式构造器调用必须是构造器的第一条语句，因此两者不能在同一个构造器主体中同时显式出现。可以用 `this(...)` 委托给另一个调用 `super(...)` 的构造器。

## 16. 第一次创建子类对象时，静态初始化、实例初始化和构造器按什么顺序执行？

**答** 在父子类都还没有完成初始化的前提下，先执行父类的静态初始化，再执行子类的静态初始化。创建对象时实例字段先取得默认值。随后先执行父类的实例字段初始化器和实例初始化块，再执行父类构造器主体，最后以相同方式完成子类的实例初始化和构造。

## 17. 静态字段、静态代码块、实例字段和实例代码块，哪一项先执行？

```java
class Demo {
    static int a = mark("static-field");
    static { mark("static-block"); }
    { mark("instance-block"); }
    int b = mark("instance-field");
    Demo() { mark("constructor"); }
    static int mark(String label) {
        System.out.println(label);
        return 0;
    }
    public static void main(String[] args) {
        new Demo();
    }
}
```

**答** 依次输出 **static-field、static-block、instance-block、instance-field、constructor**。这里的普通静态字段初始化器与静态代码块按源码顺序执行。实例字段初始化器与实例代码块也按源码顺序执行，再进入构造器剩余部分。

## 18. 连续两次创建子类对象，哪些初始化逻辑会重复执行？

```java
class Demo {
    static class Base {
        static { System.out.println("A"); }
        { System.out.println("B"); }
        Base() { System.out.println("C"); }
    }
    static class Child extends Base {
        static { System.out.println("D"); }
        { System.out.println("E"); }
        Child() { System.out.println("F"); }
    }
    public static void main(String[] args) {
        new Child();
        new Child();
    }
}
```

**答** 依次输出 **A、D、B、C、E、F、B、C、E、F**。父类和子类的静态初始化各执行一次。每个新对象都要重新执行父类与子类的实例初始化块和构造器。

## 19. 构造器通过 `this(...)` 调用了另一个构造器，实例初始化块会执行两遍吗？

```java
class Ticket {
    { System.out.println("init"); }
    Ticket() {
        this(1);
        System.out.println("outer");
    }
    Ticket(int id) {
        System.out.println(id);
    }
}
new Ticket();
```

**答** 依次输出 **init、1、outer**。两个构造器都在初始化同一个对象。真正调用父类构造器的那个构造器负责在父类构造结束后执行本类的实例初始化逻辑，委托方返回后再执行剩余语句。

## 20. 读取一个类的编译期常量会执行它的静态代码块吗？

```java
class Demo {
    static class Config {
        static final int PORT = 8080;
        static final int RETRIES = Integer.parseInt("3");
        static { System.out.println("init"); }
    }
    public static void main(String[] args) {
        System.out.println(Config.PORT);
        System.out.println(Config.RETRIES);
    }
}
```

**答** 依次输出 **8080、init、3**。读取编译期常量 `PORT` 不会引发 `Config` 初始化。`RETRIES` 的初始化包含方法调用，读取它时要先完成 `Config` 的静态初始化，然后才能执行外层的打印。

## 21. 用子类名读取父类声明的静态字段，父类和子类都会初始化吗？

```java
class Demo {
    static class Parent {
        static int count = 7;
        static { System.out.println("parent"); }
    }
    static class Child extends Parent {
        static { System.out.println("child"); }
    }
    public static void main(String[] args) {
        System.out.println(Child.count);
    }
}
```

**答** 依次输出 **parent、7**。这个非常量静态字段实际声明在 `Parent` 中，单独读取它不会触发 `Child` 的静态初始化。采用 `Parent.count` 的写法更能体现它的归属。

## 22. 为什么静态字段明明写了初始值，读取时却可能得到 0？

```java
class Demo {
    static int first = read();
    static int second = 42;
    static int read() { return second; }
    public static void main(String[] args) {
        System.out.println(first);
        System.out.println(second);
    }
}
```

**答** 依次输出 **0、42**。初始化 `first` 时调用了 `read()`，此时 `second` 只有默认值 0。执行下一行初始化器后它才变为 42。直接在第一行写 `static int first = second;` 则受到前向引用规则限制，会编译失败。

## 23. 公共类中的 `public static final int LIMIT = 100;` 改为 200，调用方为什么还可能读到 100？

**答** 调用方在编译时可能已把常量值 100 直接写入自己的代码。只更新定义常量的类，未重新编译的调用方可能继续使用旧值。跨模块修改这类常量时要重新编译依赖方。运行期间会变化的配置更适合通过方法读取。

## 24. 表达式的运算优先级和求值顺序是一回事吗？方法实参按什么顺序求值？

**答** 优先级和结合性决定表达式怎样分组。Java 对普通二元运算先求左操作数，再求右操作数。多个实参也按从左到右的顺序求值。`f() + g() * h()` 中乘法优先级更高，方法调用顺序仍是 `f`、`g`、`h`。

## 25. `&&`、`||` 与 `&`、`|` 用于布尔值时有什么区别？

```java
int calls = 0;
boolean a = false && ++calls > 0;
System.out.println(calls);
boolean b = false & ++calls > 0;
System.out.println(calls);
boolean c = true || ++calls > 0;
System.out.println(calls);
boolean d = true | ++calls > 0;
System.out.println(calls);
```

**答** 依次输出 **0、1、1、2**。`&&` 左侧为假、`||` 左侧为真时都能跳过右侧。布尔运算 `&` 和 `|` 在左侧正常求值后还会计算右侧。因此判空保护应写成 `s != null && !s.isEmpty()`。

## 26. `&`、`|`、`^`、`~` 用在整数上分别代表什么？

**答** `&` 是按位与，两位都为 1 才保留 1。`|` 是按位或，有一位为 1 就得到 1。`^` 是按位异或，两位不同得到 1。`~` 翻转每一位。以 `int` 为例，`6 & 3` 得到 2，`6 | 3` 得到 7，`6 ^ 3` 得到 5，`~6` 得到 −7。

## 27. `<<`、`>>`、`>>>` 有什么区别？负数右移和除法得到的结果相同吗？

```java
System.out.println(3 << 2);
System.out.println(-5 >> 1);
System.out.println(-5 / 2);
System.out.println(-1 >>> 1);
```

**答** 依次输出 **12、-3、-2、2147483647**。左移在低位补零，带符号右移在高位补符号位，无符号右移在高位补零。负数带符号右移一位相当于除以 2 后向下取整，而整数除法向零截断。

## 28. 为什么 `1 << 32` 等于 1？如果要计算 2 的 32 次方应该怎么写？

**答** 左操作数提升为 `int` 后，移位距离只取低 5 位，相当于 `32 & 31`，结果为 0。左操作数是 `long` 时取低 6 位。写成 `1L << 32` 才会得到 `4294967296L`。写成 `(long) (1 << 32)` 时转换得太晚。

## 29. 为什么 byte 值 −1 和 `0xFF` 做按位与会得到 255？

**答** `byte` 参与按位运算时先提升为 `int`，负数在高位补 1。掩码 `0xFF` 只保留最低 8 位，使结果位于 0 到 255 之间。读取二进制数据时可以用 `b & 0xFF`，也可以使用 `Byte.toUnsignedInt(b)`。

## 30. 用一个整数表示多个独立权限时，怎样设置、取消和检查某项权限？

**答** 可以让阅读、编辑、删除分别使用掩码 `1`、`2`、`4`。`flags |= EDIT` 开启编辑，`flags &= ~EDIT` 取消编辑，`flags ^= EDIT` 切换编辑状态。`(flags & mask) != 0` 表示至少具备一项，`(flags & mask) == mask` 表示具备指定的全部权限。

## 31. 三元运算符会同时计算两个分支吗？下面输出什么？

```java
int attempts = 0;
boolean cached = true;
int result = cached ? 100 : ++attempts;
System.out.println(result);
System.out.println(attempts);
```

**答** 依次输出 **100、0**。`?:` 在运行时只执行选中的分支，因此 `++attempts` 没有执行。不过编译时两个分支都要通过类型检查，也都会影响条件表达式的类型推导。

## 32. JDK 8 的 switch 可以使用哪些类型？能直接匹配 null 吗？

**答** 支持 `byte`、`short`、`char`、`int` 及各自的包装类，还支持枚举和 `String`。不支持 `long`、`float`、`double` 和 `boolean`。JDK 8 的 `switch` 无法用 `case null` 匹配空引用，传入空的包装类、字符串或枚举引用会抛出 `NullPointerException`。

## 33. switch 中某个 case 省略 break 会怎样？default 总是最后执行吗？

**答** 传统冒号形式的 `switch` 从匹配的标签进入，若没有 `break`、`return` 或异常等中断，就顺序执行后面的语句，即使后续标签不匹配也一样。`default` 可以放在中间。没有匹配项时从它进入，也可能从上一个分支顺序执行到它。

## 34. 循环中的 break、continue 和 return 分别结束什么？

**答** `break` 结束最近一层可以退出的循环或 `switch`。`continue` 结束本轮循环，进入下一次迭代的更新或条件判断。`return` 结束当前方法的执行，按返回类型交回结果。循环内部嵌套 `switch` 时，分支内普通 `break` 只退出该 `switch`。

## 35. 如何在内层循环中直接结束外层循环？下面最终访问了几个位置？

```java
int visits = 0;
outer:
for (int row = 0; row < 3; row++) {
    for (int col = 0; col < 3; col++) {
        visits++;
        if (row == 1 && col == 1) {
            break outer;
        }
    }
}
System.out.println(visits);
```

**答** 输出 **5**。第一行访问 3 个位置，第二行访问前 2 个位置后，`break outer` 结束带标签的外层循环。若改为 `continue outer`，就会跳过这一行剩余列，继续处理下一行。

## 36. assert 适合校验用户输入吗？为什么不能把重要操作放在断言表达式里？

**答** 不适合。Java 断言默认关闭，可以用 `-ea` 开启。未开启时断言表达式不会求值。将赋值、写入或必要的业务检查放进去，可能使程序行为依赖启动参数。断言适合核对内部不变量，校验业务输入应使用明确的条件判断，并在不合法时返回错误或抛出异常。

---

[← Object 类与对象机制](../objects/)　·　[Java 总目录](../)　·　[泛型 →](../generics/)
