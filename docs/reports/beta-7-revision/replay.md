# 复测说明

从包含当前报告的 review 提交检出独立工作树，保留完整 Git 历史以及 skybreak-beta-1 和 skybreak-beta-1-5 标签。详见[环境与取件](../../handoff/beta-7-revision/TESTS.md)和[构建说明](../../development/README.md)。以下从根目录运行，使用不含玩家资料的新目录。保留每次命令的退出码。中断后换输出目录，禁止覆盖旧样本。先核对指纹和源码重建。

```sh
T=$(mktemp -d)
V=$(mktemp -d)
D=docs/handoff/beta-7-revision
G=dist/Skybreak.html
export CPUSET=0-3 OPENBLAS_NUM_THREADS=1
python tests/verify.py
python build.py
git diff --exit-code -- dist
python tests/verify.py
python tests/test_file9.py dist/Skybreak.zip
python tests/test_file9.py dist/Skybreak.zip --local
for file in Skybreak.html Skybreak.zip
do
  curl -fsSL --retry 2 "https://github.com/J-Ruan/test1/raw/69872311c9625097066e63b7e9d63c7c188106e0/dist/$file" -o "$T/$file"
done
(cd "$T" && sha256sum -c "$OLDPWD/$D/baseline/game.sha256")
git show db843c7:dist/Skybreak.html > "$T/b4.html"
git show 987162c:dist/Skybreak.html > "$T/b5.html"
git show 3cde495:dist/Skybreak.html > "$T/b6.html"
python "$D/probe.py" "$T/Skybreak.html" "$V/before" --check
bash tests/replay7r.sh "$T" "$V/smoke" smoke
bash tests/replay7r.sh "$T" "$V/ui" ui
git show 0c8f5c9:dist/Skybreak.html > "$T/press.html"
python tests/press7r.py "$V/press-old" "$T/press.html"
python tests/press7r.py "$V/press-new" "$G"
```

修前的严格探针和 0c8f5c9 按压预期非零。smoke 和 ui 内部并发以控制功能复验时间，逐项看 status，不能仅看外层 shell。真实文件协议单独列结论。录屏走真实输入与受控场景，两条计时路径见[审片说明](film/README.md)。

```sh
bash tests/replay7r.sh "$T" "$V/film" film
python tests/swipe7r.py "$V/film/before-retap" "$T/Skybreak.html" classic
python tests/swipe7r.py "$V/film/after-retap" "$G" classic
python tests/timeline7.py "$V/film/before-retap"
python tests/timeline7.py "$V/film/after-retap"
python tests/repeat7.py "$V/repeat" "$G" repeat
python tests/timeline7.py "$V/repeat"
python tests/routes7r.py "$V/gate-video" gate
python tests/routes7r.py "$V/short-video" short
```

帧耗组独占同机顺序运行。确保 CPUSET 为本机允许的同一组核。查 matrix/status、full、confirm、budget.log 和 final.csv。对于超线的组保留判定，独立确认也必须通过。未插桩组和诊断组分开。报告中的历史 2389280 只用于按原表复算。执行时间较长，建议按以下独立命令逐段保留日志。

```sh
bash tests/old7r.sh "$T" "$V/oldcost" > "$V/oldcost.txt" 2>&1
taskset -c "$CPUSET" python tests/inspect7r.py "$T/Skybreak.html" "$T/Skybreak.html" "$V/oldtrace" --switch opening town raid
taskset -c "$CPUSET" python tests/inspect7r.py "$G" "$G" "$V/trace" --switch opening town raid
bash tests/replay7r.sh "$T" "$V/response" raf
bash tests/matrix7r.sh "$T" "$V/matrix" "$G"
python "$D/budget.py" "$V/matrix/cost" "$G" > "$V/check.csv"
cmp "$V/matrix/final.csv" "$V/check.csv"
bash tests/replay7r.sh "$T" "$V/memory" heap
bash tests/regression7.sh "$V/suite"
cat "$V"/{smoke,ui,film,response,memory,suite}/status "$V"/suite/*/status.txt
python docs/handoff/beta-7/measure.py docs/handoff/beta-6/baseline/mix.wav docs/handoff/beta-7/baseline/mix.wav "$V/suite/fixes/mix/mix.wav"
```

只复核已交付资料可用下列命令。重新汇总时在副本工作。audit 验证游戏身份、相对路径、样本和表格完整性并复算预算。它打印的预算退出码 1 表示有失败，2 表示不完整。脚本自身返回 0 只表示资料核对成功。

```sh
python tests/audit7r.py
cp -r docs/reports/beta-7-revision "$V/copy"
python tests/summarize7r.py "$V/copy"
python tests/tails7r.py "$V/copy/cost" "$V/recomputed-tails.csv"
python tests/retention7r.py "$V/copy/deep" "$V/recomputed-retention.csv"
cmp "$V/recomputed-retention.csv" "$V/copy/retention.csv"
cmp "$V/recomputed-tails.csv" "$V/copy/tails.csv"
```

历史版本仅查询公开元数据，制品指纹取自 Git 树。独立延长实验单独输出，不能替换先前六批内存数据。

```sh
python tests/history7.py "$V/history"
python tests/bounded7r.py "$V/bounded" on "$G" edit
```

在含完整历史的最终副本中，取新的空闲路径回下载。脚本只读指定提交，逐文件与 Git 比较，保留各自相对路径，避免不同录像同名混淆。

```sh
bash tests/retrieve7r.sh "$(git rev-parse HEAD)" "$V/download"
```

开声返厅再用以下两条脚本验证战场声部。第一条是保留的失败实验，原空降现场预期结束时因缺战场声部而断言失败。第二条改为先落地并通过输入实际射击再检查，单独记录。补充实验有并发，仅用于引用和资源释放诊断。

```sh
python tests/mixheap7r.py "$V/mixheap" on "$G"
python tests/fireheap7r.py "$V/fireheap" on "$G"
python tests/extraheap7r.py "$V/copy/deep" "$V/recomputed-extra.csv"
cmp "$V/recomputed-extra.csv" "$V/copy/extra.csv"
```
