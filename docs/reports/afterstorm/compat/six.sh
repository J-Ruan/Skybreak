#!/bin/bash
# Run only on an isolated, built candidate. All actions use new anonymous profiles.
set -u
V=$1
A=docs/handoff/beta-4
mkdir -p "$V/log"
sha256sum dist/Skybreak.* > "$V/start.txt"
run() {
    local name=$1
    shift
    local row="$V/log/$name.txt"
    if [ -f "$row" ];then echo "Occupied $row";return 1;fi
    case "$name" in
      test_game) set -- tests/afterstorm_offline.py;;
      feedback_edges|test_entry8|modes) set -- tests/experience_legacy.py "$name";;
      local|test_file9)
        id=zip-route; if [[ "$name" == local ]];then id=zip-local;fi
        saved=docs/reports/afterstorm
        code=$(awk -v k="$id" '$1==k{print $2}' "$saved/status")
        [[ $code =~ ^[0-9]+$ ]] && test -s "$saved/logs/$id.txt" || exit 2
        printf 'Shared capture %s/logs/%s.txt, exit %s\n' "$saved" "$id" "$code" > "$row"
        echo "$name $code" |tee -a "$V/status.txt"
        return;;
      active4) set -- tests/active7.py "$V/$name";;
      closing) set -- tests/relay7.py closing5 "$V/$name";;
      edges) set -- tests/relay7.py edges6 "$V/$name";;
    esac
    printf '%q ' python "$@" >"$row"
    printf '\n' >>"$row"
    python "$@" >>"$row" 2>&1
    echo "$name $?" | tee -a "$V/status.txt"
}
case "$2" in
  tactics)
    run range "$A/range_check.py" --expect after --out "$V/range.json"
    run retake "$A/retake.py" --out "$V/retake.json"
    run rounds "$A/rounds.py" --out "$V/rounds.json"
    run summary "$A/summarize.py" "$V"
    run shooting docs/handoff/beta-3/probe.py --out "$V/shooting.json" --compare docs/handoff/beta-3/baseline.json
    for t in grid4 rules4 edge4 matches4; do run "$t" "tests/$t.py" "$V"; done
    for t in active4 lab4; do run "$t" "tests/$t.py" "$V/$t"; done
    ;;
  maps)
    run matrix5 tests/matrix5.py "$V/matrix" 41 73 79 219 5903 8321
    run survive5 tests/survive5.py "$V/survival"
    run routes5 tests/routes5.py "$V/routes"
    run bounds5 tests/bounds5.py "$V/bounds"
    ;;
  archive)
    for t in guard4 assets4 intro4; do run "$t" "tests/$t.py" "$V/$t.json"; done
    run local tests/test_file9.py --local
    for t in directions firecheck feedback_checks feedback_wall feedback_controls feedback_edges test_file9 test_entry8 test_game articulation modes test_upgrade_b15 compare; do run "$t" "tests/$t.py"; done
    ;;
  port)
    run port5 tests/port5.py "$V/port"
    run power tests/port5.py "$V/power" --power
    run surfaces5 tests/surfaces5.py "$V/weather"
    ;;
  fixes)
    for t in boundary sidearm;do run "$t" "docs/handoff/beta-5/$t.py" --out "$V/$t.json" --check;done
    run closing tests/closing5.py "$V/closing"
    run doors docs/handoff/beta-6/doors.py --out "$V/doors.json" --screens "$V/doors"
    run stress docs/handoff/beta-6/stress.py --out "$V/stress.json"
    run edges tests/edges6.py "$V/edges"
    run mix docs/handoff/beta-6/mix.py --out "$V/mix"
    ;;
esac
sha256sum --check "$V/start.txt"
