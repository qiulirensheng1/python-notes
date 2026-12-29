---
layout: page
title: Java 面试题 12 · 常用 API 与特殊语法
date: 2026-12-29 00:00:00
description: 金额计算、日期时间、枚举、内部类与可变参数。本专题共 36 道面试题，附答案与代码示例。
java_topic: 12
comments: false
disableNunjucks: true
markdown:
  anchorAlias: true
  smartypants: false
---

## 01. 金额计算为什么常用 BigDecimal？什么时候用整数分更合适？

**答** `BigDecimal` 能精确表示有限十进制数，并允许显式指定舍入规则。单价、折扣、汇率等可能有不同小数位数的运算适合使用它。若所有金额都固定到分，保存和累加可以使用 `long` 表示分，同时明确单位并检查溢出。分摊或打折产生不足一分的结果时仍需约定舍入规则。

## 02. `new BigDecimal("0.10")`、`new BigDecimal(0.1)` 和 `BigDecimal.valueOf(0.1)` 有什么区别？

**答** 字符串构造保留输入的十进制数值和两位小数。`double` 构造精确保留二进制浮点数的实际值，得到略大于十进制 0.1 的数。`valueOf(0.1)` 根据 `Double.toString` 的结果构造，得到标度为 1 的 `0.1`。如果原始输入是文本，直接使用文本构造可以避免中途丢失精度和末尾的零。

## 03. BigDecimal 的 `precision`、`scale` 和 `unscaledValue` 分别表示什么？

```java
java.math.BigDecimal price = new java.math.BigDecimal("12.30");
System.out.println(price.precision());
System.out.println(price.scale());
System.out.println(price.unscaledValue());
```

**答** 依次输出 **4、2、1230**。`precision` 是未缩放整数的十进制数字位数，`scale` 是标度，`unscaledValue` 是未缩放整数。这里的值为 1230 × 10⁻²。标度也可以是负数，例如 `1E+3` 的标度是 −3。

## 04. 为什么 BigDecimal 的 `equals` 与 `compareTo` 对同一对金额给出不同结果？

```java
java.math.BigDecimal a = new java.math.BigDecimal("1.0");
java.math.BigDecimal b = new java.math.BigDecimal("1.00");
System.out.println(a.equals(b));
System.out.println(a.compareTo(b));
System.out.println(a.add(b));
System.out.println(a);
```

**答** 依次输出 **false、0、2.00、1.0**。`equals` 同时比较数值和标度，`compareTo` 只比较数值大小。判断金额是否等值可用 `a.compareTo(b) == 0`。加法返回新对象，精确相加时结果取两者中较大的标度，原来的 `a` 保持不变。

## 05. BigDecimal 做除法为什么会抛出 ArithmeticException？怎样保留两位小数？

**答** 除数为零会抛出异常。即使除数非零，`BigDecimal.ONE.divide(BigDecimal.valueOf(3))` 也要求得到精确的有限十进制结果，而 1/3 是无限循环小数。业务允许四舍五入时，可以使用 `a.divide(b, 2, RoundingMode.HALF_UP)`。只传舍入模式的重载会使用被除数的标度，未必保留两位小数。

## 06. `setScale` 会修改原值吗？`HALF_UP`、`HALF_EVEN`、`DOWN` 和 `FLOOR` 怎么区分？

**答** `setScale` 返回调整后的结果，调用方要接收返回值。以保留一位小数为例，舍入结果如下。

| 舍入模式 | `2.25` | `-2.25` | 规则 |
|----------|--------|---------|------|
| `HALF_UP` | 2.3 | −2.3 | 取最近值，正好在中间时远离零 |
| `HALF_EVEN` | 2.2 | −2.2 | 取最近值，正好在中间时保留偶数末位 |
| `DOWN` | 2.2 | −2.2 | 向零截断 |
| `FLOOR` | 2.2 | −2.3 | 向负无穷方向取值 |

如果业务禁止丢失任何非零小数，可以使用 `RoundingMode.UNNECESSARY`，需要舍入时就会抛出异常。

## 07. 怎样把元精确转换成整数分，同时发现不足一分的余数和整数溢出？

```java
java.math.BigDecimal amount = new java.math.BigDecimal("12.30");
long cents = amount.movePointRight(2).longValueExact();
System.out.println(cents);
System.out.println(java.math.BigDecimal.valueOf(cents, 2));
```

**答** 依次输出 **1230、12.30**。右移两位小数点后，`longValueExact()` 要求数值能被 `long` 精确表示。`12.301` 元会留下不足一分的部分，超出 `long` 范围也会抛出异常。`12.300` 可以精确转成 1230 分。若业务连多写的零也不允许，应另行校验输入格式。

## 08. 10 元平均分给 3 人，怎样保证分配后的总金额仍为 10 元？

**答** 对非负金额先换算成 1000 分，整数除法得到每人 333 分，余数为 1 分。按确定的顺序给前 1 人多分 1 分，最终为 3.34、3.33、3.33 元。若直接将每份结果都四舍五入到 3.33 元，总额就少了一分。分配前还要确保人数大于零。

## 09. Date、LocalDate、LocalTime、LocalDateTime 和 Instant 应该怎样选择？

**答** 先判断业务要表达一个日历日期、当地时间，还是时间线上的确定瞬间。

| 类型 | 表示的内容 | 示例 |
|------|------------|------|
| `java.util.Date` | 旧式日期时间对象，表示毫秒精度的瞬间，可修改 | 对接旧接口 |
| `LocalDate` | 只有年月日 | 生日、账单日期 |
| `LocalTime` | 只有一天内的时间 | 每天 09:00 营业 |
| `LocalDateTime` | 当地日期时间，不带时区或偏移量 | 门店当地预约时间 |
| `Instant` | 时间线上的确定瞬间 | 支付完成时刻 |
| `ZonedDateTime` | 结合时区规则的日期时间 | 跨时区会议 |

旧接口和新接口交互时可用 `date.toInstant()` 与 `Date.from(instant)`。转成 `Date` 会丢失毫秒以下的精度。

## 10. LocalDateTime 为什么不能直接确定一个时间戳？如何区分秒和毫秒？

**答** 不同地区的同一个本地时间可以对应不同的瞬间。需要提供时区，例如 `local.atZone(zone).toInstant()`，或者给出明确的偏移量。秒级时间戳用 `Instant.ofEpochSecond(seconds)`，毫秒级用 `Instant.ofEpochMilli(millis)`。反向转换分别用 `getEpochSecond()` 和 `toEpochMilli()`，单位应由接口约定。

## 11. 同一笔订单在 UTC 和上海为什么可能属于不同的结算日期？

```java
java.time.Instant paid = java.time.Instant.parse("2025-01-01T16:10:00Z");
System.out.println(paid.atZone(java.time.ZoneOffset.UTC).toLocalDate());
System.out.println(paid.atZone(java.time.ZoneId.of("Asia/Shanghai")).toLocalDate());
```

**答** 依次输出 **2025-01-01、2025-01-02**。这个瞬间在上海已经是次日 00:10。结算时应先按业务时区转换，再提取日期。若先截取 UTC 日期，后续已无法恢复当天具体时刻。

## 12. 如何查询某个时区内一整天的记录？为什么不用当天的 23:59:59 当结束时间？

**答** 先计算 `date.atStartOfDay(zone).toInstant()`，再计算 `date.plusDays(1).atStartOfDay(zone).toInstant()`。查询条件采用 `time >= start && time < end`。这样既不会漏掉最后一秒内带小数的记录，也不会重复计入次日零点。发生夏令时切换时，当地一天可能不等于 24 小时。

## 13. Period 和 Duration 有什么区别？`getDays()` 等于总天数吗？

```java
java.time.LocalDate start = java.time.LocalDate.of(2024, 1, 1);
java.time.LocalDate end = java.time.LocalDate.of(2024, 2, 2);
java.time.Period gap = java.time.Period.between(start, end);
System.out.println(gap.getMonths());
System.out.println(gap.getDays());
System.out.println(java.time.temporal.ChronoUnit.DAYS.between(start, end));
```

**答** 依次输出 **1、1、32**。`Period` 按年月日分解，`getDays()` 只取其中的日分量。求两个日期之间的总天数可以用 `ChronoUnit.DAYS.between`。`Duration` 按秒和纳秒计量经过的时长。在带时区的时间上，[增加一个日历日](https://docs.oracle.com/javase/8/docs/api/java/time/Period.html)与增加固定 24 小时可能得到不同的当地时间。

## 14. 格式化日期时，`YYYY`、`yyyy`、`uuuu` 以及 `MM`、`mm` 分别代表什么？

**答** 在 [DateTimeFormatter](https://docs.oracle.com/javase/8/docs/api/java/time/format/DateTimeFormatter.html) 中，`YYYY` 是基于周的年份，跨年附近可能和日历年份不同。`yyyy` 表示纪元内的年份，`uuuu` 表示连续年份，其中数值 0 对应公元前 1 年。`MM` 表示月份，`mm` 表示分钟。普通日期时间可使用 `uuuu-MM-dd HH:mm:ss`，其中 `HH` 表示 24 小时制。

## 15. 怎样保证解析 `2025-02-29` 时直接报错？格式化器可以复用吗？

**答** 使用 `DateTimeFormatter.ofPattern("uuuu-MM-dd").withResolverStyle(ResolverStyle.STRICT)`，再调用 `LocalDate.parse(text, formatter)`。2025 年不是闰年，这个日期会触发 `DateTimeParseException`。默认的 `SMART` 解析可能把日期调整到当月最后一天。`DateTimeFormatter` 不可变，可以声明为 `static final` 复用。

## 16. 1 月 31 日连续加两次一个月，和直接加两个月的结果相同吗？

```java
java.time.LocalDate day = java.time.LocalDate.of(2024, 1, 31);
System.out.println(day.plusMonths(1).plusMonths(1));
System.out.println(day.plusMonths(2));
System.out.println(day);
```

**答** 依次输出 **2024-03-29、2024-03-31、2024-01-31**。第一次加一个月时，2 月没有 31 日，结果调整到 29 日。第二次以 29 日为起点，所以得到 3 月 29 日。若规则是“每月最后一天”，应在目标月份使用 `TemporalAdjusters.lastDayOfMonth()`。

## 17. 枚举和一组 `public static final int` 常量有什么区别？

**答** 枚举为一组有限的取值定义了独立类型。参数声明为 `OrderStatus` 时，不能随意传入表示其他含义的整数。每个枚举常量都是一个有名称的实例，可以封装状态码、说明和行为。引用变量仍然可以为 `null`，需要根据业务决定是否接受。

## 18. 枚举为什么不能显式继承其他类？可以实现接口吗？

**答** 声明 `enum Status` 时，它的直接父类已经是 `Enum<Status>`。Java 的类只有一个直接父类，因此枚举不能再写 `extends` 指定别的类。它可以实现一个或多个接口，也可以把共有逻辑交给字段引用的其他对象处理。

## 19. 枚举的构造器什么时候执行？为什么不能在外部 `new` 一个枚举实例？

**答** 枚举类型初始化时，按声明顺序创建各个常量，并把常量后面的实参传给构造器。枚举构造器不能声明为 `public` 或 `protected`，省略访问修饰符时为私有。语言规则禁止通过普通的 `new` 表达式创建枚举实例，这样取值范围由声明中的常量确定。

## 20. 枚举的 `name()`、`ordinal()`、`toString()` 和 `valueOf()` 有什么区别？

```java
class Demo {
    enum Status {
        NEW, PAID;
        public String toString() {
            return this == PAID ? "已支付" : "待支付";
        }
    }
    public static void main(String[] args) {
        System.out.println(Status.PAID.name());
        System.out.println(Status.PAID.ordinal());
        System.out.println(Status.PAID);
        System.out.println(Status.valueOf("PAID") == Status.PAID);
    }
}
```

**答** 依次输出 **PAID、1、已支付、true**。`name()` 返回源码中的常量名，`ordinal()` 从 0 开始计数。`toString()` 可以自定义展示文本。`valueOf` 根据常量名精确匹配，传 `"已支付"` 或 `"paid"` 都会抛出 `IllegalArgumentException`。

## 21. 为什么数据库里的状态码不宜用 `ordinal()`？换成 `name()` 就一定安全吗？

**答** 插入新常量或调整声明顺序会改变 `ordinal()`，旧记录可能被解释为另一种状态。`name()` 不受排序影响，但重命名也会破坏兼容性。可以给每个常量声明独立且稳定的 `code`，读取数据时显式转换，并约定如何处理未识别的编码。

## 22. 枚举可以有抽象方法吗？怎样让不同常量实现不同的计算规则？

```java
class Demo {
    enum Operation {
        ADD { int apply(int a, int b) { return a + b; } },
        MAX { int apply(int a, int b) { return Math.max(a, b); } };
        abstract int apply(int a, int b);
    }
    public static void main(String[] args) {
        System.out.println(Operation.ADD.apply(3, 5));
        System.out.println(Operation.MAX.apply(3, 5));
    }
}
```

**答** 依次输出 **8、5**。枚举可以声明抽象方法，各常量必须提供相应实现。调用方只需要调用 `apply`，新增运算时在新的常量里定义规则，避免在多个调用点重复写分支。

## 23. 枚举常量可以用 `==` 比较吗？单元素枚举为什么常用于实现单例？

**答** 同一枚举类型中的每个常量都有固定身份，`status == Status.PAID` 可以直接比较，即使 `status` 为 `null` 也会安全返回 `false`。只声明一个常量就能提供唯一入口。标准反射构造器不能另建枚举实例，原生反序列化会按常量名找回已有实例。枚举里的可变字段仍需单独管理。

## 24. 静态嵌套类、成员内部类、局部类和匿名类怎样区分？

**答** 先看类声明在哪里，再看创建对象是否需要关联外部实例。

| 类型 | 声明位置 | 常见用途 |
|------|----------|----------|
| 静态嵌套类 | 类体内，用 `static` 修饰 | 与外部类关系紧密、能独立工作的构建器 |
| 非静态成员内部类 | 类体内，不带 `static` | 需要操作某一个外部实例的组件 |
| 局部类 | 方法体等局部代码块中，有名称 | 只在当前作用域复用的小型实现 |
| 匿名类 | 创建对象的表达式中，无显式类名 | 临时实现接口或继承某个类 |

严格来说，静态嵌套类不属于内部类。局部类、匿名类是否具有关联的外部实例，还取决于它们所处的上下文。

## 25. 非静态成员内部类怎样创建？内外两层有同名字段时访问哪一个？

```java
class Demo {
    private int value = 10;
    class Inner {
        int value = 20;
        void show() {
            System.out.println(this.value);
            System.out.println(Demo.this.value);
        }
    }
    public static void main(String[] args) {
        Demo outer = new Demo();
        Inner inner = outer.new Inner();
        inner.show();
    }
}
```

**答** 依次输出 **20、10**。`outer.new Inner()` 让内部类实例与 `outer` 关联。`this` 表示当前内部类对象，`Demo.this` 表示对应的外部类对象。Java 允许嵌套在同一顶层类中的代码访问彼此的私有成员。

## 26. 静态嵌套类能访问外部类的 private 实例字段吗？

**答** 能，但需要一个明确的外部对象。静态嵌套类中没有隐含的 `Outer.this`，可通过参数接收 `Outer owner`，再使用 `owner.value`。能否访问私有成员由访问权限决定，是否需要接收对象由成员是否为实例成员决定。

## 27. 匿名类能声明构造器吗？既要调用父类构造器又要初始化自己的字段怎么办？

**答** 匿名类没有可写在构造器前面的类名，因此不能显式声明构造器。可以用 `new Parent(arg) { ... }` 把参数传给父类，并在匿名类中使用字段初始化器或实例初始化块。方法体内捕获的局部变量必须是 `final` 或实际未再赋值的变量。

## 28. 为什么一个小小的内部类对象可能让很大的外部对象长期存活？如何避免？

**答** 假设页面组件把读取自身字段的内部类回调注册到长期存活的事件源，回调为了访问页面对象会保留相应引用。页面关闭后如果没有注销回调，页面数据也可能一直被引用。可以在关闭时注销回调，或使用静态嵌套类，只传入真正需要的小块数据。显式保存整个页面引用仍然会有同样的问题。

## 29. Java 数组是对象吗？为什么 `int[]` 可以赋给 Object，却不能赋给 `Object[]`？

**答** 数组本身是对象，拥有固定长度和运行时组件类型。`Object[]` 要求元素为引用类型，`int[]` 的元素是基本类型，所以两者不能直接赋值。`int[][]` 的元素是 `int[]` 对象，因此 `Object[] rows = new int[2][3];` 可以编译。

## 30. 为什么 `Number[] values = new Integer[2];` 可以编译，写入 Double 却会失败？

**答** 引用类型数组允许协变，`Integer[]` 可以赋给 `Number[]`。编译器根据 `Number[]` 允许写入 `Double`，但实际数组要求每个非空元素都能赋给 `Integer`。写入 `values[0] = 1.5;` 时会抛出 `ArrayStoreException`，原位置不会因此存入这个值。

## 31. `System.arraycopy` 和 `Arrays.copyOf` 有什么区别？源区间与目标区间重叠会怎样？

```java
int[] a = {1, 2, 3, 4, 5};
System.arraycopy(a, 0, a, 1, 4);
System.out.println(java.util.Arrays.toString(a));
System.out.println(java.util.Arrays.toString(java.util.Arrays.copyOf(a, 7)));
```

**答** 依次输出 **[1, 1, 2, 3, 4]、[1, 1, 2, 3, 4, 0, 0]**。`System.arraycopy` 向已有数组的指定区间复制，重叠时效果等同于先保存源区间再写回。`Arrays.copyOf` 创建指定长度的新数组，过长时补默认值，过短时截断。复制对象数组时两者都只复制元素引用。

## 32. 复制二维数组时，为什么对外层调用一次 `clone()` 不够？怎样复制长度不同的各行？

```java
int[][] source = {{1}, {2, 3}, null};
int[][] copy = source.clone();
for (int i = 0; i < source.length; i++) {
    if (source[i] != null) {
        copy[i] = source[i].clone();
    }
}
copy[1][0] = 9;
System.out.println(source[1][0]);
System.out.println(copy[1][0]);
System.out.println(copy[2] == null);
```

**答** 依次输出 **2、9、true**。外层 `clone()` 只复制各行引用。逐行克隆非空的 `int[]`，就能让每行的整数存储独立，同时保留不等长的行和 `null`。若最内层存放的是可变对象，还要决定对象本身是否需要复制。

## 33. 对数组做二分查找前有什么要求？返回负数时如何找出插入位置？

```java
int[] data = {10, 20, 40, 50};
int result = java.util.Arrays.binarySearch(data, 30);
System.out.println(result);
System.out.println(-result - 1);
```

**答** 依次输出 **-3、2**。查找范围必须按与本次搜索一致的顺序排好。未找到时返回 `-(插入下标) - 1`，这里的 30 应插入下标 2。若有多个相等元素，普通二分查找不保证返回第一个或最后一个。

## 34. 可变参数 `String... args` 在方法内是什么？能和 `String[] args` 同名重载吗？

**答** 方法体中的 `args` 类型为 `String[]`。形参列表最多有一个可变参数，并且必须放在最后。`print(String...)` 和 `print(String[])` 的参数类型相同，不能只靠这两种写法声明重载。直接传入已有数组时，方法内对元素的修改可能影响调用方。

## 35. 可变参数方法不传参数、传一个 null 元素、传入 null 数组有什么区别？

```java
class Demo {
    static void show(String... items) {
        System.out.println(items == null ? "无数组" : items.length);
    }
    public static void main(String[] args) {
        show();
        show((String) null);
        show((String[]) null);
    }
}
```

**答** 依次输出 **0、1、无数组**。空实参列表会形成长度为 0 的数组，`(String) null` 是数组里的一个元素，`(String[]) null` 表示整个数组引用为空。直接写 `show(null)` 容易引发编译器警告，应显式说明想传哪一种。

## 36. 为什么传一个整数和传一个整数数组时，同一个可变参数重载的优先级看起来不同？

```java
class Demo {
    static String pick(Object value) { return "Object"; }
    static String pick(int... values) { return "int[]"; }
    public static void main(String[] args) {
        System.out.println(pick(1));
        System.out.println(pick(new int[]{1}));
        System.out.println(pick(1, 2));
    }
}
```

**答** 依次输出 **Object、int[]、int[]**。传入一个整数时，装箱后可以匹配固定参数 `Object`，无须进入可变参数调用阶段。传入现成的 `int[]` 时，`pick(int...)` 也能按固定数组参数匹配，且比 `Object` 更具体。传入两个整数时才需要把多个实参打包成数组。

---

[← IO 流与序列化](../io/)　·　[Java 总目录](../)
