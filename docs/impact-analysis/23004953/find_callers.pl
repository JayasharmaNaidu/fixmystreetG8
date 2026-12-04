#!/usr/bin/env perl
use strict; use warnings;
use PPI; use File::Find;

my %want = map { $_ => 1 } qw(check_for_errors report_check_for_errors);
my $files = 0;

find({ no_chdir => 1, wanted => sub {
    return unless /\.pm$/;
    my $file = $File::Find::name;
    my $doc  = PPI::Document->new($file) or do { warn "Could not parse $file\n"; return };
    $files++;
    $doc->index_locations;
    my $arrows = $doc->find(sub {
        $_[1]->isa('PPI::Token::Operator') && $_[1]->content eq '->'
    }) || [];
    for my $op (@$arrows) {
        my $name = $op->snext_sibling or next;
        next unless $name->isa('PPI::Token::Word') && $want{ $name->content };
        my $sub = $op;
        $sub = $sub->parent while $sub && !$sub->isa('PPI::Statement::Sub');
        printf "%s:%d  calls ->%s  inside sub %s\n",
            $file, $op->line_number, $name->content,
            $sub ? $sub->name : '(top level)';
    }
}}, 'perllib');

print "\nParsed $files .pm files.\n";